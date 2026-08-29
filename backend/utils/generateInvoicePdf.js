const PDFDocument = require('pdfkit');

/**
 * Streams a simple invoice PDF directly to an Express response.
 * @param {import('express').Response} res
 * @param {{invoice: object, shopOwner: object, customer: object, device: object}} data
 */
const streamInvoicePdf = (res, { invoice, shopOwner, customer, device }) => {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text(shopOwner.shopName || 'Quick Serve', { align: 'left' });
  doc.fontSize(10).fillColor('#555').text(shopOwner.address || '');
  doc.moveDown(1.5);

  doc.fillColor('#000').fontSize(16).text('INVOICE', { align: 'right' });
  doc.fontSize(10).text(`Invoice #: ${invoice.invoiceNumber}`, { align: 'right' });
  doc.text(`Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}`, { align: 'right' });
  doc.moveDown(1);

  doc.fontSize(12).text('Bill To:');
  doc.fontSize(10).text(customer.name);
  if (customer.email) doc.text(customer.email);
  doc.text(customer.contactNumber);
  doc.moveDown(0.5);

  doc.fontSize(12).text('Device:');
  doc.fontSize(10).text(`${device.deviceType} - ${device.deviceModel || 'N/A'}`);
  doc.text(`Token: ${device.tokenId}`);
  doc.text(`Issue: ${device.issueDescription}`);
  doc.moveDown(1);

  doc.fontSize(12).text('Charges:');
  doc.moveDown(0.3);
  invoice.lineItems.forEach((item) => {
    doc.fontSize(10).text(`${item.label}`, 50, doc.y, { continued: true, width: 400 });
    doc.text(`₹${item.amount.toFixed(2)}`, { align: 'right' });
  });

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.5);

  doc.fontSize(11).text(`Total Amount: ₹${invoice.totalAmount.toFixed(2)}`, { align: 'right' });
  doc.text(`Amount Paid: ₹${invoice.amountPaid.toFixed(2)}`, { align: 'right' });
  doc.fontSize(12).text(`Balance Due: ₹${invoice.remainingAmount.toFixed(2)}`, { align: 'right' });

  doc.moveDown(2);
  doc.fontSize(9).fillColor('#888').text('Thank you for choosing us for your repair needs.', {
    align: 'center',
  });

  doc.end();
};

module.exports = { streamInvoicePdf };
