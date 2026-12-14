import { cors, preflight, getAdminUser } from '../_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const user = await getAdminUser(req);
    return res.status(200).json({ isAdmin: !!user, email: user?.email || null });
  } catch (err) {
    cors(res);
    res.status(500).json({ isAdmin: false, error: err.message });
  }
}
