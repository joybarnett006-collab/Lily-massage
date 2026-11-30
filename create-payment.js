export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Payment service is not configured' });
  }

  const services = {
    'Relaxation Massage': 80,
    'Deep Tissue Massage': 100,
    'Full Body Massage': 120,
    'Back, Neck & Shoulder': 60,
    'Hot Stone Massage': 130,
    'Swedish Massage': 90,
    'Aromatherapy Massage': 110,
    'Couples Massage': 200
  };

  const { service, invoiceNo } = req.body || {};
  if (!Object.prototype.hasOwnProperty.call(services, service)) {
    return res.status(400).json({ error: 'Please select a valid massage service.' });
  }
  if (typeof invoiceNo !== 'string' || !/^LILY-[A-Za-z0-9-]{4,32}$/.test(invoiceNo)) {
    return res.status(400).json({ error: 'Invalid invoice number.' });
  }

  const amount = services[service] + 50; // $50 new-client booking fee
  const origin = `https://${req.headers.host}`;

  try {
    const response = await fetch('https://api.nowpayments.io/v1/invoice', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: 'usd',
        order_id: invoiceNo,
        order_description: `Lily Massage - ${service} - ${invoiceNo}`,
        success_url: `${origin}/?payment=success&invoice=${encodeURIComponent(invoiceNo)}`,
        cancel_url: `${origin}/?payment=cancelled&invoice=${encodeURIComponent(invoiceNo)}`
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.invoice_url) {
      console.error('NOWPayments invoice creation failed:', response.status, data);
      return res.status(502).json({ error: 'NOWPayments could not create a payment invoice.' });
    }

    return res.status(200).json({ invoice_url: data.invoice_url });
  } catch (error) {
    console.error('NOWPayments connection error:', error);
    return res.status(502).json({ error: 'Unable to connect to the payment service.' });
  }
}
