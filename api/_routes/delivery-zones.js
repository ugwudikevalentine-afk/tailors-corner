import supabase from './_db-client.js';
import { cors, preflight, handleError } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const { data, error } = await supabase.from('delivery_zones').select('*').eq('active', true).order('fee', { ascending: true });
    if (error) throw error;
    return res.status(200).json(data);
  } catch (err) { handleError(res, err); }
}
