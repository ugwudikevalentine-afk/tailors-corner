import supabase from './_db-client.js';
import { cors, preflight, handleError } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { order_number, email } = req.body || {};
    if (!order_number || !email) return res.status(400).json({ error: 'Order number and email are required' });

    // Private tracking: order number AND matching email required
    const { data, error } = await supabase.from('orders')
      .select('*, items:order_items(*)')
      .eq('order_number', order_number.trim())
      .ilike('email', email.trim())
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Order not found. Check your order number and the email used at checkout.' });
    return res.status(200).json(data);
  } catch (err) { handleError(res, err); }
}
