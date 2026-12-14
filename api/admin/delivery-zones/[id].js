import supabase from '../../db-client.js';
import { cors, preflight, handleError, requireAdmin } from '../../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const { id } = req.query;
  try {
    if (req.method === 'PUT') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { name, fee, description, active } = req.body || {};
      const update = {};
      if (name !== undefined) update.name = name;
      if (fee !== undefined) update.fee = Number(fee);
      if (description !== undefined) update.description = description;
      if (active !== undefined) update.active = active;
      const { data, error } = await supabase.from('delivery_zones').update(update).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { error } = await supabase.from('delivery_zones').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
