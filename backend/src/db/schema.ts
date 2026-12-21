/**
 * Relational schema for the ITAD prototype.
 *
 * Main entities:
 *  - organizations / users      : customers, technicians and admins (RBAC)
 *  - assets / storage_devices   : IT assets received for disposition and the data-bearing drives inside them
 *  - custody_events             : append-only chain-of-custody log, hash-chained for tamper evidence
 *  - erasure_records            : sanitization results per drive (NIST SP 800-88 / IEEE 2883)
 *  - documents                  : issued PDFs (erasure certificates, WEEE/ESG reports), verifiable by hash + QR code
 */
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  integer,
  bigint,
  numeric,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ---------- Enums ----------

export const userRole = pgEnum("user_role", ["admin", "technician", "customer"]);

export const assetCategory = pgEnum("asset_category", [
  "laptop",
  "desktop",
  "server",
  "smartphone",
  "tablet",
  "storage_drive",
  "network_device",
  "monitor",
  "printer",
  "other",
]);

/** EU WEEE Directive 2012/19/EU, Annex III categories (from 15 Aug 2018). */
export const weeeCategory = pgEnum("weee_category", [
  "1_temperature_exchange",
  "2_screens_monitors",
  "3_lamps",
  "4_large_equipment",
  "5_small_equipment",
  "6_small_it_telecom",
]);

export const assetStatus = pgEnum("asset_status", [
  "received",
  "erasure_pending",
  "erased",
  "erasure_failed",
  "destroyed",
  "refurbished",
  "resold",
  "recycled",
]);

export const storageType = pgEnum("storage_type", ["hdd", "ssd_sata", "nvme", "emmc", "usb_flash", "other"]);

export const custodyEventType = pgEnum("custody_event_type", [
  "collected",
  "in_transit",
  "received",
  "stored",
  "erasure_started",
  "erasure_completed",
  "physically_destroyed",
  "refurbished",
  "sold",
  "recycled",
  "handed_over",
]);

/** Sanitization level per NIST SP 800-88 and IEEE 2883-2022. */
export const sanitizationMethod = pgEnum("sanitization_method", ["clear", "purge", "destruct"]);

export const sanitizationTechnique = pgEnum("sanitization_technique", [
  "overwrite",
  "block_erase",
  "crypto_erase",
  "nvme_sanitize",
  "ata_secure_erase",
  "degauss",
  "shred",
  "disintegrate",
]);

export const erasureResult = pgEnum("erasure_result", ["passed", "failed"]);

export const documentType = pgEnum("document_type", ["erasure_certificate", "weee_report", "esg_report"]);

// ---------- Tables ----------

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
};

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  registrationNumber: varchar("registration_number", { length: 50 }),
  country: varchar("country", { length: 2 }).notNull(), // ISO 3166-1 alpha-2
  ...timestamps,
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 254 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    fullName: varchar("full_name", { length: 200 }).notNull(),
    role: userRole("role").notNull(),
    /** Set for customer users; null for internal staff (admin/technician). */
    organizationId: uuid("organization_id").references(() => organizations.id),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

export const assets = pgTable(
  "assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),
    assetTag: varchar("asset_tag", { length: 64 }).notNull(),
    serialNumber: varchar("serial_number", { length: 128 }),
    category: assetCategory("category").notNull(),
    weeeCategory: weeeCategory("weee_category").notNull(),
    manufacturer: varchar("manufacturer", { length: 100 }),
    model: varchar("model", { length: 100 }),
    weightKg: numeric("weight_kg", { precision: 10, scale: 3 }),
    hasDataStorage: boolean("has_data_storage").notNull().default(true),
    status: assetStatus("status").notNull().default("received"),
    receivedAt: timestamp("received_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("assets_org_tag_uq").on(t.organizationId, t.assetTag),
    index("assets_org_idx").on(t.organizationId),
    index("assets_serial_idx").on(t.serialNumber),
  ],
);

export const storageDevices = pgTable(
  "storage_devices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.id),
    serialNumber: varchar("serial_number", { length: 128 }).notNull(),
    type: storageType("type").notNull(),
    manufacturer: varchar("manufacturer", { length: 100 }),
    model: varchar("model", { length: 100 }),
    capacityBytes: bigint("capacity_bytes", { mode: "number" }),
    ...timestamps,
  },
  (t) => [index("storage_devices_asset_idx").on(t.assetId)],
);

/**
 * Append-only. Each row stores the hash of the previous event for the same asset,
 * so any later modification breaks the chain (see lib/hash.ts).
 */
export const custodyEvents = pgTable(
  "custody_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.id),
    sequence: integer("sequence").notNull(),
    eventType: custodyEventType("event_type").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    location: varchar("location", { length: 200 }),
    actorUserId: uuid("actor_user_id").references(() => users.id),
    notes: text("notes"),
    prevHash: varchar("prev_hash", { length: 64 }),
    hash: varchar("hash", { length: 64 }).notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("custody_asset_seq_uq").on(t.assetId, t.sequence)],
);

export const erasureRecords = pgTable(
  "erasure_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    storageDeviceId: uuid("storage_device_id")
      .notNull()
      .references(() => storageDevices.id),
    method: sanitizationMethod("method").notNull(),
    technique: sanitizationTechnique("technique").notNull(),
    /** e.g. "nwipe", "nvme-cli", "hdparm", "manual". */
    tool: varchar("tool", { length: 50 }).notNull(),
    toolVersion: varchar("tool_version", { length: 50 }),
    passes: integer("passes"),
    verificationPerformed: boolean("verification_performed").notNull().default(false),
    result: erasureResult("result").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    operatorUserId: uuid("operator_user_id").references(() => users.id),
    /** Raw tool output kept as evidence (imported nwipe / nvme-cli logs). */
    rawLog: text("raw_log"),
    ...timestamps,
  },
  (t) => [index("erasure_device_idx").on(t.storageDeviceId)],
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: documentType("type").notNull(),
    /** Human-readable number printed on the PDF, e.g. "EC-2026-000123". */
    documentNumber: varchar("document_number", { length: 32 }).notNull(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),
    erasureRecordId: uuid("erasure_record_id").references(() => erasureRecords.id),
    periodStart: timestamp("period_start", { withTimezone: true }),
    periodEnd: timestamp("period_end", { withTimezone: true }),
    /** SHA-256 of the exact PDF bytes issued. */
    sha256: varchar("sha256", { length: 64 }).notNull(),
    /** Random public code encoded in the QR code / verification URL. */
    verificationCode: varchar("verification_code", { length: 64 }).notNull(),
    pdf: text("pdf_base64").notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
    issuedByUserId: uuid("issued_by_user_id").references(() => users.id),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("documents_number_uq").on(t.documentNumber),
    uniqueIndex("documents_verification_uq").on(t.verificationCode),
    index("documents_org_idx").on(t.organizationId),
  ],
);
