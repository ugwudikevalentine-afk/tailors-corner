import crypto from 'crypto';
import supabase from '../_db-client.js';
import { cors, handleError, paystackReady, paystackVerify, markOrderPaid } from '../_shared.js';

export default async function handler(req, res) {
  cors(res);
  try {
    // Always acknowledge quickly so Paystack doesn't retry needlessly
    if (!paystackReady()) return res.status(200).json({ ignored: true });

    const event = req.body;
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const signature = req.headers['x-paystack-signature'];

    // Best-effort signature validation (the platform may reparse the body, so we
    // additionally re-verify every event with Paystack before acting on it).
    if (signature && secret) {
      const computed = crypto.createHmac('sha512', secret).update(JSON.stringify(event || {})).digest('hex');
      if (computed !== signature) console.warn('[paystack-webhook] signature mismatch — re-verifying via Paystack API');
    }

    if (!event || event.event !== 'charge.success') return res.status(200).json({ ok: true });

    const ref = event.data?.reference;
    if (!ref) return res.status(200).json({ ok: true });

    // Authoritative re-verification: never mark paid from the webhook payload alone
    const result = await paystackVerify(ref);
    if (result?.data?.status === 'success') {
      const { data: order } = await supabase.from('orders').select('id, order_number, total').eq('payment_ref', ref).maybeSingle();
      // Confirm the amount matches the order total before fulfilling
      if (order && Number(result.data.amount) === Math.round(Number(order.total) * 100)) {
        await markOrderPaid(order.order_number);
      } else {
        console.warn('[paystack-webhook] amount mismatch for', ref);
      }
    }
    return res.status(200).json({ ok: true });
  } catch (err) { handleError(res, err); }
}
