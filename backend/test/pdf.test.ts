import { describe, expect, it } from "vitest";
import { renderErasureCertificate } from "../src/modules/reports/pdf.js";

describe("erasure certificate PDF", () => {
  it("renders a PDF", async () => {
    const pdf = await renderErasureCertificate({
      documentNumber: "EC-2026-000001",
      issuedAt: new Date("2026-12-01T10:00:00Z"),
      verificationUrl: "http://localhost:5173/verify/abc123",
      customerName: "Example Oy",
      asset: { assetTag: "EXA-00001", serialNumber: "SN123", manufacturer: "Dell", model: "Latitude 7440" },
      device: { serialNumber: "DRV999", type: "nvme", capacityBytes: 512e9 },
      erasure: {
        method: "purge", technique: "nvme_sanitize", tool: "nvme-cli", toolVersion: "2.9",
        result: "passed", verificationPerformed: true,
        startedAt: new Date("2026-11-30T09:00:00Z"), completedAt: new Date("2026-11-30T09:05:00Z"), operatorName: "Test Tech",
      },
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1000);
  });
});
