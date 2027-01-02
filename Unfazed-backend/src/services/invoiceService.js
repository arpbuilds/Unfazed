const PDFDocument = require("pdfkit");

const streamInvoicePDF = (res, { payment, therapist, client }) => {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${payment._id}.pdf`,
  );

  doc.pipe(res);

  // Header
  doc.fontSize(20).font("Helvetica-Bold").text("Unfazed", { align: "left" });
  doc
    .fontSize(10)
    .font("Helvetica")
    .fillColor("#64748b")
    .text("Practice Management & Clinical Billing", { align: "left" });

  doc.moveDown();
  doc
    .fontSize(16)
    .font("Helvetica-Bold")
    .fillColor("#0f172a")
    .text("TAX INVOICE", { align: "right" });

  doc.moveDown();
  doc
    .fontSize(10)
    .font("Helvetica")
    .text(`Invoice ID: INV-${String(payment._id).slice(-6).toUpperCase()}`)
    .text(
      `Date: ${new Date(payment.paidAt || payment.createdAt).toLocaleDateString("en-IN")}`,
    )
    .text(`Status: ${payment.status.toUpperCase()}`);

  doc.moveDown();

  // From / To
  doc.font("Helvetica-Bold").text("Billed By:");
  doc
    .font("Helvetica")
    .text(therapist?.name || "Therapist")
    .text(therapist?.email || "");

  doc.moveDown(0.5);

  doc.font("Helvetica-Bold").text("Billed To:");
  doc
    .font("Helvetica")
    .text(client?.name || "Client")
    .text(client?.email || "");

  doc.moveDown(1.5);

  // Line item (18% GST inclusive breakdown)
  const baseAmount = payment.amount || 0;
  const subtotal = Math.round((baseAmount / 1.18) * 100) / 100;
  const gstAmount = Math.round((baseAmount - subtotal) * 100) / 100;

  doc
    .font("Helvetica-Bold")
    .text("Description", 50, doc.y, { continued: true });
  doc.text("Amount (INR)", 400, doc.y, { align: "right" });
  doc
    .moveTo(50, doc.y + 4)
    .lineTo(550, doc.y + 4)
    .stroke("#cbd5e1");
  doc.moveDown(0.8);

  doc
    .font("Helvetica")
    .text(payment.description || "Therapy Session", 50, doc.y, {
      continued: true,
    });
  doc.text(`INR ${subtotal.toFixed(2)}`, 400, doc.y, { align: "right" });

  doc.moveDown(0.5);
  doc.text("GST (18% included)", 50, doc.y, { continued: true });
  doc.text(`INR ${gstAmount.toFixed(2)}`, 400, doc.y, { align: "right" });

  doc
    .moveTo(50, doc.y + 8)
    .lineTo(550, doc.y + 8)
    .stroke("#0f172a");
  doc.moveDown(1);

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .text("Total Paid", 50, doc.y, { continued: true });
  doc.text(`INR ${baseAmount.toFixed(2)}`, 400, doc.y, { align: "right" });

  if (payment.gatewayTransactionId) {
    doc.moveDown(1);
    doc
      .fontSize(9)
      .font("Helvetica")
      .fillColor("#475569")
      .text(`Transaction ID: ${payment.gatewayTransactionId}`);
  }

  doc.end();
};

module.exports = { streamInvoicePDF };
