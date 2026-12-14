import supabase from './_db-client.js';
import { cors, preflight, handleError, requireAdmin } from './_shared.js';

function slugify(s) { return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { name, slug, description } = req.body || {};
      const { data, error } = await supabase.from('categories')
        .insert({ name, slug: slug || slugify(name), description: description || null })
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
