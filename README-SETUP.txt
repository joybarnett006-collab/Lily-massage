LILY MASSAGE WEBSITE — SETUP NOTES

This folder is a Vercel-ready website package.

IMPORTANT:
- Payment credentials are NOT included. Never paste secret keys into the website files or GitHub.
- Paystack must be approved/configured for the currency and international cards you intend to accept. The sample integration initializes a USD transaction; Paystack may reject it unless USD is enabled for your account.
- NOWPayments checkout currently requests BTC. Customers will see cryptocurrency payment instructions on the NOWPayments hosted checkout. The website cannot disguise that checkout as a card payment.
- This starter package creates checkout sessions but does NOT save bookings to a database or automatically confirm paid appointments. Do not treat a return to payment-success.html as proof of payment. A secure production launch needs a booking database and verified provider webhooks/order matching.

VERCEL DEPLOYMENT:
1. Upload the CONTENTS of this folder to the ROOT of the GitHub repository connected to Vercel. index.html must be at repository root, not inside a nested folder.
2. In Vercel Project > Settings > Environment Variables, add the needed secrets:
   PAYSTACK_SECRET_KEY
   NOWPAYMENTS_API_KEY
   NOWPAYMENTS_IPN_SECRET
3. Add secrets only after obtaining them from the provider dashboards. Do not share them in chat or commit them to GitHub.
4. Redeploy after setting environment variables.

For local preview, static page works, but payment routes require Vercel Functions and valid environment variables.
