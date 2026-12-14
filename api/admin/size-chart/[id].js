import supabase from '../../db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const { id } = req.query;
  try {
    if (req.method === 'PUT') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { label, waist, hips, lap, length, notes, sort_order } = req.body || {};
      const update = {};
      if (label !== undefined) update.label = label;
      if (waist !== undefined) update.waist = waist;
      if (hips !== undefined) update.hips = hips;
      if (lap !== undefined) update.lap = lap;
      if (length !== undefined) update.length = length;
      if (notes !== undefined) update.notes = notes;
      if (sort_order !== undefined) update.sort_order = Number(sort_order);
      const { data, error } = await supabase.from('size_chart').update(update).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { error } = await supabase.from('size_chart').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
