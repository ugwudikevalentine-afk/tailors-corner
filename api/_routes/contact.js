import supabase from './_db-client.js';
import { cors, preflight, handleError } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) return res.status(400).json({ error: 'Name, email and message are required' });
    if (!/\S+@\S+\.\S+/.test(email)) return res.status(400).json({ error: 'Invalid email' });
    const { data, error } = await supabase.from('messages').insert({ name, email, subject: subject || null, message }).select().single();
    if (error) throw error;
    return res.status(201).json({ ok: true });
  } catch (err) { handleError(res, err); }
}
