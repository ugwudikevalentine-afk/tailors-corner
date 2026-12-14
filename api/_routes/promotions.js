import supabase from './_db-client.js';
import { cors, preflight, handleError } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const { data, error } = await supabase.from('promotions').select('*').eq('active', true).order('created_at', { ascending: false });
    if (error) throw error;
    return res.status(200).json(data);
  } catch (err) { handleError(res, err); }
}
