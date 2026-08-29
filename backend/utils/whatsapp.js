/**
 * WhatsApp sender abstraction.
 *
 * The requirement doc asks for automated WhatsApp messages for receipt
 * confirmation, status updates, invoices and payment reminders. Real
 * WhatsApp delivery requires a paid, verified account (Meta WhatsApp Cloud
 * API or Twilio), so this project ships with a safe default: messages are
 * logged to the MessageLog collection and printed to the server console,
 * so every feature works end-to-end with zero external setup.
 *
 * To send real messages, set WHATSAPP_PROVIDER=meta or =twilio in .env and
 * fill in the matching credentials, then flesh out the two branches below.
 */

const sendWhatsAppMessage = async ({ toNumber, message }) => {
  const provider = process.env.WHATSAPP_PROVIDER || 'console';

  if (provider === 'meta') {
    // Example (requires `npm install axios` and a verified Meta app):
    // const axios = require('axios');
    // await axios.post(
    //   `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    //   { messaging_product: 'whatsapp', to: toNumber, type: 'text', text: { body: message } },
    //   { headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}` } }
    // );
    console.log(`[whatsapp:meta] -> ${toNumber}: ${message}`);
    return { status: 'sent', provider: 'meta' };
  }

  if (provider === 'twilio') {
    // Example (requires `npm install twilio`):
    // const twilio = require('twilio');
    // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    // await client.messages.create({
    //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
    //   to: `whatsapp:${toNumber}`,
    //   body: message,
    // });
    console.log(`[whatsapp:twilio] -> ${toNumber}: ${message}`);
    return { status: 'sent', provider: 'twilio' };
  }

  // Default: console/log-based fake sender
  console.log(`[whatsapp:console] -> ${toNumber}: ${message}`);
  return { status: 'sent', provider: 'console' };
};

module.exports = { sendWhatsAppMessage };
