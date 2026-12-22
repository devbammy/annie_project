/**
 * Synthetic test-data generator.
 *
 * Usage: npm run db:seed            (default: 5 customers x 40 assets)
 *        npm run db:seed -- 10 100  (10 customers x 100 assets)
 *
 * Uses a fixed faker seed, so the same arguments always produce the same data.
 * WARNING: wipes all existing data first.
 */
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db, closeDb } from "./client.js";
import * as s from "./schema.js";
import { custodyEventHash } from "../lib/hash.js";

faker.seed(42);

const [orgCount = 5, assetsPerOrg = 40] = process.argv.slice(2).map(Number);
const password = process.env.SEED_PASSWORD ?? "change-me";

type Category = (typeof s.assetCategory.enumValues)[number];
type WeeeCat = (typeof s.weeeCategory.enumValues)[number];

const CATALOG: Array<{ category: Category; weee: WeeeCat; kg: [number, number]; drives: number; makes: string[] }> = [
  { category: "laptop", weee: "6_small_it_telecom", kg: [1.1, 2.8], drives: 1, makes: ["Dell", "Lenovo", "HP", "Apple"] },
  { category: "desktop", weee: "5_small_equipment", kg: [5, 9], drives: 1, makes: ["Dell", "HP", "Lenovo"] },
  { category: "server", weee: "4_large_equipment", kg: [15, 30], drives: 4, makes: ["Dell", "HPE", "Supermicro"] },
  { category: "smartphone", weee: "6_small_it_telecom", kg: [0.15, 0.25], drives: 1, makes: ["Apple", "Samsung"] },
  { category: "monitor", weee: "2_screens_monitors", kg: [3, 7], drives: 0, makes: ["Dell", "LG", "Samsung"] },
  { category: "network_device", weee: "6_small_it_telecom", kg: [0.5, 4], drives: 0, makes: ["Cisco", "Ubiquiti"] },
];

async function main() {
  console.log(`Seeding ${orgCount} organizations x ${assetsPerOrg} assets ...`);
  await db.execute(
    sql`TRUNCATE documents, erasure_records, custody_events, storage_devices, assets, users, organizations CASCADE`,
  );

  const passwordHash = await bcrypt.hash(password, 10);

  const [admin] = await db
    .insert(s.users)
    .values({ email: "admin@itad.test", passwordHash, fullName: "System Admin", role: "admin" })
    .returning();
  const technicians = await db
    .insert(s.users)
    .values(
      [1, 2].map((n) => ({ email: `tech${n}@itad.test`, passwordHash, fullName: faker.person.fullName(), role: "technician" as const })),
    )
    .returning();

  for (let o = 0; o < orgCount; o++) {
    const [org] = await db
      .insert(s.organizations)
      .values({ name: faker.company.name(), registrationNumber: faker.string.numeric(8), country: faker.helpers.arrayElement(["FI", "SE", "DE", "NL"]) })
      .returning();
    await db.insert(s.users).values({
      email: `customer${o + 1}@itad.test`,
      passwordHash,
      fullName: faker.person.fullName(),
      role: "customer",
      organizationId: org!.id,
    });

    for (let a = 0; a < assetsPerOrg; a++) {
      const spec = faker.helpers.arrayElement(CATALOG);
      const receivedAt = faker.date.between({ from: "2025-01-01", to: "2026-11-30" });
      const outcome = faker.helpers.weightedArrayElement([
        { value: "refurbished" as const, weight: 5 },
        { value: "recycled" as const, weight: 3 },
        { value: "destroyed" as const, weight: 1 },
        { value: "erasure_pending" as const, weight: 1 },
      ]);

      const [asset] = await db
        .insert(s.assets)
        .values({
          organizationId: org!.id,
          assetTag: `${org!.name.slice(0, 3).toUpperCase()}-${String(a + 1).padStart(5, "0")}`,
          serialNumber: faker.string.alphanumeric({ length: 10, casing: "upper" }),
          category: spec.category,
          weeeCategory: spec.weee,
          manufacturer: faker.helpers.arrayElement(spec.makes),
          model: faker.commerce.productName(),
          weightKg: faker.number.float({ min: spec.kg[0], max: spec.kg[1], fractionDigits: 3 }).toString(),
          hasDataStorage: spec.drives > 0,
          status: outcome,
          receivedAt,
        })
        .returning();

      // Chain-of-custody events, hash-chained
      const tech = faker.helpers.arrayElement(technicians);
      const steps: Array<(typeof s.custodyEventType.enumValues)[number]> = ["collected", "in_transit", "received"];
      if (spec.drives > 0) steps.push("erasure_started");
      if (outcome !== "erasure_pending") {
        if (spec.drives > 0) steps.push("erasure_completed");
        steps.push(outcome === "refurbished" ? "refurbished" : outcome === "destroyed" ? "physically_destroyed" : "recycled");
      }
      let prevHash: string | null = null;
      let t = new Date(receivedAt.getTime() - 2 * 86400_000);
      for (const [i, eventType] of steps.entries()) {
        t = new Date(t.getTime() + faker.number.int({ min: 1, max: 48 }) * 3600_000);
        const payload = { assetId: asset!.id, sequence: i + 1, eventType, occurredAt: t, location: "Main facility", actorUserId: tech!.id, notes: null };
        const hash = custodyEventHash(prevHash, payload);
        await db.insert(s.custodyEvents).values({ ...payload, prevHash, hash });
        prevHash = hash;
      }

      // Storage devices + erasure records
      for (let d = 0; d < spec.drives; d++) {
        const type = spec.category === "smartphone" ? "emmc" : faker.helpers.arrayElement(["hdd", "ssd_sata", "nvme"] as const);
        const [device] = await db
          .insert(s.storageDevices)
          .values({
            assetId: asset!.id,
            serialNumber: faker.string.alphanumeric({ length: 12, casing: "upper" }),
            type,
            capacityBytes: faker.helpers.arrayElement([256, 512, 1000, 2000]) * 1e9,
          })
          .returning();
        if (outcome === "erasure_pending") continue;

        const destroyed = outcome === "destroyed";
        const startedAt = new Date(receivedAt.getTime() + 86400_000);
        await db.insert(s.erasureRecords).values({
          storageDeviceId: device!.id,
          method: destroyed ? "destruct" : type === "hdd" ? "clear" : "purge",
          technique: destroyed ? "shred" : type === "hdd" ? "overwrite" : type === "nvme" ? "nvme_sanitize" : "ata_secure_erase",
          tool: destroyed ? "shredder" : type === "hdd" ? "nwipe" : type === "nvme" ? "nvme-cli" : "hdparm",
          passes: type === "hdd" && !destroyed ? 1 : null,
          verificationPerformed: !destroyed,
          result: faker.datatype.boolean({ probability: 0.97 }) ? "passed" : "failed",
          startedAt,
          completedAt: new Date(startedAt.getTime() + faker.number.int({ min: 10, max: 600 }) * 60_000),
          operatorUserId: tech!.id,
        });
      }
    }
  }
  console.log(`Done. Demo logins: admin@itad.test, tech1@itad.test, customer1@itad.test ... (password from SEED_PASSWORD). Admin id ${admin!.id}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
