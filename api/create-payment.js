const SERVICES = {
  relaxation: { name: 'Relaxation Massage', price: 80 },
  deep_tissue: { name: 'Deep Tissue Massage', price: 100 },
  full_body: { name: 'Full Body Massage', price: 120 },
  back_neck_shoulder: { name: 'Back, Neck & Shoulder', price: 60 },
  hot_stone: { name: 'Hot Stone Massage', price: 130 },
  swedish: { name: 'Swedish Massage', price: 90 },
  aromatherapy: { name: 'Aromatherapy Massage', price: 110 },
  couples: { name: 'Couples Massage', price: 200 },
};
const json = (res, status, body) => { res.status(status).setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  try {
    const { name, email, phone, service, date, time, newClient, method } = req.body || {};
    if (!name || !email || !phone || !SERVICES[service] || !date || !time || !['yes','no'].includes(newClient) || !['paystack','nowpayments'].includes(method)) return json(res, 400, { error: 'Please complete all booking fields.' });
    const item = SERVICES[service];
    const fee = newClient === 'yes' ? 50 : 0;
    const total = item.price + fee;
    const orderId = `LILY-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
    const origin = `https://${req.headers.host}`;
    const description = `${item.name}; booking fee $${fee}; appointment ${date} ${time}`;
    if (method === 'paystack') {
      if (!process.env.PAYSTACK_SECRET_KEY) return json(res, 503, { error: 'Card payments are not configured yet. Please try the other payment method or contact Lily Massage.' });
      const r = await fetch('https://api.paystack.co/transaction/initialize', { method:'POST', headers:{Authorization:`Bearer ${process.env.PAYSTACK_SECRET_KEY}`,'Content-Type':'application/json'}, body:JSON.stringify({ email, amount:Math.round(total*100), currency:'USD', reference:orderId, callback_url:`${origin}/payment-success.html`, metadata:{order_id:orderId,customer_name:name,phone,service: item.name,booking_fee:fee,appointment_date:date,appointment_time:time} }) });
      const d = await r.json();
      if (!r.ok || !d.status || !d.data?.authorization_url) return json(res, 502, { error: d.message || 'Paystack could not start checkout. Confirm USD payments are enabled on your Paystack account.' });
      return json(res, 200, { checkoutUrl:d.data.authorization_url });
    }
    if (!process.env.NOWPAYMENTS_API_KEY) return json(res, 503, { error: 'NOWPayments is not configured yet. Please choose card payment or contact Lily Massage.' });
    if (!process.env.NOWPAYMENTS_IPN_SECRET) return json(res, 503, { error: 'NOWPayments notification secret is not configured yet.' });
    const r = await fetch('https://api.nowpayments.io/v1/invoice', { method:'POST', headers:{'x-api-key':process.env.NOWPAYMENTS_API_KEY,'Content-Type':'application/json'}, body:JSON.stringify({ price_amount:total, price_currency:'usd', pay_currency:'btc', ipn_callback_url:`${origin}/api/nowpayments-ipn`, order_id:orderId, order_description:`Lily Massage - ${description}`, success_url:`${origin}/payment-success.html`, cancel_url:`${origin}/?payment=cancelled` }) });
    const d = await r.json();
    if (!r.ok || !d.invoice_url) return json(res, 502, { error: d.message || 'NOWPayments could not create an invoice.' });
    return json(res, 200, { checkoutUrl:d.invoice_url });
  } catch (e) { return json(res, 500, { error:'Something went wrong while preparing payment. Please try again.' }); }
};
