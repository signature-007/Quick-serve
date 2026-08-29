const { v4: uuidv4 } = require('uuid');

// Short, human-friendly Token ID for tracking a device intake, e.g. QS-A1B2C3
const generateTokenId = () => {
  const suffix = uuidv4().split('-')[0].toUpperCase().slice(0, 6);
  return `QS-${suffix}`;
};

// Invoice number, e.g. INV-20260814-1F2E3D
const generateInvoiceNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = uuidv4().split('-')[0].toUpperCase().slice(0, 6);
  return `INV-${date}-${suffix}`;
};

module.exports = { generateTokenId, generateInvoiceNumber };
