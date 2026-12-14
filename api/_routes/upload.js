import supabase from './_db-client.js';
import { cors, preflight, handleError, requireAdmin } from './_shared.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB — within Vercel serverless body limit

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const user = await requireAdmin(req, res);
    if (!user) return;

    const { fileName, fileBase64, contentType } = req.body || {};
    if (!fileName || !fileBase64) return res.status(400).json({ error: 'Missing file data' });
    if (!ALLOWED.includes(contentType)) return res.status(400).json({ error: 'File type not allowed' });

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > MAX_BYTES) return res.status(400).json({ error: 'File too large (max 4MB)' });

    // Safe filename
    const safe = fileName.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, '');
    const ext = safe.includes('.') ? safe.split('.').pop() : contentType.split('/')[1];
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { data, error } = await supabase.storage.from('product-media').upload(path, buffer, { contentType, upsert: false });
    if (error) throw error;

    const { data: urlData } = supabase.storage.from('product-media').getPublicUrl(path);
    return res.status(200).json({ url: urlData.publicUrl, path });
  } catch (err) { handleError(res, err); }
}
