import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('delivery_zones').select('*').order('fee', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { name, fee, description, active } = req.body || {};
      const { data, error } = await supabase.from('delivery_zones').insert({ name, fee: Number(fee), description: description || null, active: active !== false }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
