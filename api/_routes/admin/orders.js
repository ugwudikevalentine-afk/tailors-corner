import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('orders')
        .select('*, items:order_items(*)')
        .order('created_at', { ascending: false }).limit(200);
      if (error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
