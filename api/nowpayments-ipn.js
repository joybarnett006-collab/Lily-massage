const crypto = require('crypto');
function sortObject(value) {
  if (Array.isArray(value)) return value.map(sortObject);
  if (value && typeof value === 'object') return Object.keys(value).sort().reduce((out, key) => { out[key] = sortObject(value[key]); return out; }, {});
  return value;
}
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret) return res.status(503).send('IPN secret not configured');
  const signature = req.headers['x-nowpayments-sig'];
  if (!signature) return res.status(400).send('Missing signature');
  const payload = JSON.stringify(sortObject(req.body || {}));
  const expected = crypto.createHmac('sha512', secret).update(payload).digest('hex');
  const a = Buffer.from(expected, 'hex'); const b = Buffer.from(String(signature), 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).send('Invalid signature');
  // Signature is verified. A persistent booking database and order lookup are required
  // before automatically marking any appointment as paid or confirmed.
  return res.status(200).send('Notification received');
};
