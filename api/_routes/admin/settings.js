import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin, paystackReady } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data: rows } = await supabase.from('settings').select('key, value');
      const values = {};
      (rows || []).forEach((r) => { values[r.key] = r.value; });
      return res.status(200).json({ values, paystackConfigured: paystackReady(), emailServiceConfigured: !!process.env.RESEND_API_KEY });
    }
    if (req.method === 'PUT') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { values = {} } = req.body || {};
      const upserts = Object.entries(values).map(([key, value]) => ({ key, value: String(value) }));
      if (upserts.length) {
        const { error } = await supabase.from('settings').upsert(upserts, { onConflict: 'key' });
        if (error) throw error;
      }
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
