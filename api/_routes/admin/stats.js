import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const user = await requireAdmin(req, res);
    if (!user) return;

    const [total, paid, pending, production, low, recent, messages] = await Promise.all([
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('total').eq('payment_status', 'paid'),
      supabase.from('orders').select('*', { count: 'exact', head: true }).in('status', ['paid', 'awaiting_review']),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'in_production'),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_custom', false).lte('stock', 5),
      supabase.from('orders').select('id, order_number, customer_name, email, total, status, created_at').order('created_at', { ascending: false }).limit(6),
      supabase.from('messages').select('id, name, email, message, created_at').order('created_at', { ascending: false }).limit(5),
    ]);

    const revenue = (paid.data || []).reduce((s, o) => s + Number(o.total || 0), 0);
    res.status(200).json({
      totalOrders: total.count || 0,
      paidOrders: (paid.data || []).length,
      revenue,
      pendingReview: pending.count || 0,
      inProduction: production.count || 0,
      lowStock: low.count || 0,
      recentOrders: recent.data || [],
      recentMessages: messages.data || [],
    });
  } catch (err) { handleError(res, err); }
}
