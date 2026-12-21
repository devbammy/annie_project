import PDFDocument from "pdfkit";
import QRCode from "qrcode";

export interface ErasureCertificateData {
  documentNumber: string;
  issuedAt: Date;
  verificationUrl: string;
  customerName: string;
  asset: { assetTag: string; serialNumber: string | null; manufacturer: string | null; model: string | null };
  device: { serialNumber: string; type: string; capacityBytes: number | null };
  erasure: {
    method: string;
    technique: string;
    tool: string;
    toolVersion: string | null;
    result: string;
    verificationPerformed: boolean;
    startedAt: Date;
    completedAt: Date | null;
    operatorName: string | null;
  };
}

/** Renders a PDF document into a Buffer. */
function render(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // Fixed metadata dates keep output deterministic for the same input.
    const doc = new PDFDocument({ size: "A4", margin: 50, info: { CreationDate: new Date(0) } });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    build(doc);
    doc.end();
  });
}

function row(doc: PDFKit.PDFDocument, label: string, value: string) {
  doc.font("Helvetica-Bold").text(`${label}: `, { continued: true }).font("Helvetica").text(value);
}

export async function renderErasureCertificate(d: ErasureCertificateData): Promise<Buffer> {
  const qr = await QRCode.toBuffer(d.verificationUrl, { margin: 1, width: 140 });

  return render((doc) => {
    doc.fontSize(20).font("Helvetica-Bold").text("Certificate of Data Erasure", { align: "center" });
    doc.moveDown(0.3).fontSize(10).font("Helvetica").text(`No. ${d.documentNumber}`, { align: "center" });
    doc.moveDown(1.5).fontSize(11);

    row(doc, "Customer", d.customerName);
    row(doc, "Issued", d.issuedAt.toISOString());
    doc.moveDown();

    doc.font("Helvetica-Bold").fontSize(13).text("Asset").fontSize(11);
    row(doc, "Asset tag", d.asset.assetTag);
    row(doc, "Serial number", d.asset.serialNumber ?? "-");
    row(doc, "Make / model", [d.asset.manufacturer, d.asset.model].filter(Boolean).join(" ") || "-");
    doc.moveDown();

    doc.font("Helvetica-Bold").fontSize(13).text("Storage device").fontSize(11);
    row(doc, "Serial number", d.device.serialNumber);
    row(doc, "Type", d.device.type);
    row(doc, "Capacity", d.device.capacityBytes ? `${(d.device.capacityBytes / 1e9).toFixed(0)} GB` : "-");
    doc.moveDown();

    doc.font("Helvetica-Bold").fontSize(13).text("Sanitization (NIST SP 800-88 / IEEE 2883)").fontSize(11);
    row(doc, "Method", d.erasure.method.toUpperCase());
    row(doc, "Technique", d.erasure.technique);
    row(doc, "Tool", [d.erasure.tool, d.erasure.toolVersion].filter(Boolean).join(" "));
    row(doc, "Verification performed", d.erasure.verificationPerformed ? "Yes" : "No");
    row(doc, "Result", d.erasure.result.toUpperCase());
    row(doc, "Started", d.erasure.startedAt.toISOString());
    row(doc, "Completed", d.erasure.completedAt?.toISOString() ?? "-");
    row(doc, "Operator", d.erasure.operatorName ?? "-");

    doc.image(qr, doc.page.width - 50 - 140, doc.page.height - 50 - 190, { width: 140 });
    doc
      .fontSize(8)
      .text("Scan to verify authenticity:", 50, doc.page.height - 50 - 60)
      .text(d.verificationUrl);
  });
}
