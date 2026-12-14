import supabase from '../../db-client.js';
import { cors, preflight, handleError, requireAdmin, sendEmail } from '../../_shared.js';

const STATUS_EMAILS = {
  approved: { subject: 'Order approved — production starting soon', body: (o) => `<p>Hi ${o.customer_name},</p><p>Your order <strong>${o.order_number}</strong> has been approved. Production will begin shortly and takes 5–7 business days.</p>` },
  in_production: { subject: 'Your order is now in production', body: (o) => `<p>Hi ${o.customer_name},</p><p>Your order <strong>${o.order_number}</strong> is now being tailored. Production takes 5–7 business days.</p>` },
  dispatched: { subject: 'Order dispatched', body: (o) => `<p>Hi ${o.customer_name},</p><p>Your order <strong>${o.order_number}</strong> has been dispatched${o.courier ? ` via ${o.courier}` : ''}${o.tracking_number ? ` (tracking: ${o.tracking_number})` : ''}.</p>` },
  delivered: { subject: 'Order delivered', body: (o) => `<p>Hi ${o.customer_name},</p><p>Your order <strong>${o.order_number}</strong> has been delivered. Thank you for shopping with The Tailors’ Corner!</p>` },
  cancelled: { subject: 'Order cancelled', body: (o) => `<p>Hi ${o.customer_name},</p><p>Your order <strong>${o.order_number}</strong> has been cancelled. Please contact us if you have questions.</p>` },
  rejected: { subject: 'Update on your order', body: (o) => `<p>Hi ${o.customer_name},</p><p>Unfortunately your order <strong>${o.order_number}</strong> could not be accepted. Please contact us for details.</p>` },
};

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const { id } = req.query;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('orders').select('*, items:order_items(*)').eq('id', id).single();
      if (error) return res.status(404).json({ error: 'Order not found' });
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const allowed = ['status', 'payment_status', 'payment_ref', 'payment_method', 'courier', 'tracking_number', 'delivery_zone_id'];
      const update = {};
      allowed.forEach((k) => { if (k in (req.body || {})) update[k] = req.body[k]; });
      // Fetch current to detect status change for email
      const { data: before } = await supabase.from('orders').select('status, customer_name, email, order_number, courier, tracking_number').eq('id', id).maybeSingle();
      const { error } = await supabase.from('orders').update(update).eq('id', id);
      if (error) throw error;
      const { data: full } = await supabase.from('orders').select('*, items:order_items(*)').eq('id', id).single();
      // Notify customer on status change (best-effort)
      if (update.status && before && before.status !== update.status && STATUS_EMAILS[update.status] && full?.email) {
        const tpl = STATUS_EMAILS[update.status];
        await sendEmail({ to: full.email, subject: `${tpl.subject} — ${full.order_number}`, html: tpl.body(full) }).catch(() => {});
      }
      return res.status(200).json(full);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
