import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('size_chart').select('*').order('sort_order', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { label, waist, hips, lap, length, notes, sort_order } = req.body || {};
      const { data, error } = await supabase.from('size_chart').insert({ label, waist: waist || null, hips: hips || null, lap: lap || null, length: length || null, notes: notes || null, sort_order: Number(sort_order) || 0 }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
