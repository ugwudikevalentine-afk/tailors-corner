import supabase from '../_db-client.js';
import { cors, preflight, handleError, paystackReady, paystackVerify, markOrderPaid } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const reference = req.query.reference;
    if (!reference) return res.status(400).json({ error: 'Missing reference' });
    if (!paystackReady()) return res.status(200).json({ configured: false });

    // Authoritative server-side verification with Paystack
    const result = await paystackVerify(reference);
    if (!result || !result.status || result.data?.status !== 'success') {
      return res.status(200).json({ configured: true, verified: false, message: 'Payment has not been confirmed as successful yet.' });
    }

    const ref = result.data.reference;
    const { data: order } = await supabase.from('orders').select('id, order_number').eq('payment_ref', ref).maybeSingle();
    if (!order) return res.status(200).json({ configured: true, verified: false, message: 'No order found for this payment reference.' });

    // Idempotent: marks paid only if not already, then moves to awaiting_review
    await markOrderPaid(order.order_number);
    const { data: full } = await supabase.from('orders').select('*, items:order_items(*)').eq('id', order.id).single();
    return res.status(200).json({ configured: true, verified: true, order: full });
  } catch (err) { handleError(res, err); }
}
