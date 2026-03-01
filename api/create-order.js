const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args)).catch(() => global.fetch(...args));

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { amount, currency = 'INR', receipt, notes } = payload;
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!amount || !key_id || !key_secret) return res.status(400).json({ error: 'invalid_request' });
    const auth = Buffer.from(`${key_id}:${key_secret}`).toString('base64');
    const rsp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        amount,
        currency,
        receipt: receipt || `posthire_${Date.now()}`,
        notes: notes || {}
      })
    });
    const data = await rsp.json();
    if (!rsp.ok || !data.id) return res.status(500).json({ error: 'order_failed', details: data });
    res.json({ id: data.id, amount: data.amount, currency: data.currency });
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
};
