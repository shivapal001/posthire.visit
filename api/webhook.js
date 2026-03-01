const crypto = require('crypto');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('method_not_allowed');
  try {
    const webhook_secret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
    const signature = req.headers['x-razorpay-signature'] || '';
    const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    if (!webhook_secret || !signature) return res.status(400).send('bad');
    const expected = crypto.createHmac('sha256', webhook_secret).update(payload).digest('hex');
    const valid = expected === signature;
    res.status(valid ? 200 : 400).send(valid ? 'ok' : 'bad');
  } catch {
    res.status(400).send('bad');
  }
};
