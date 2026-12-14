import supabase from '../_db-client.js';
import { cors, preflight, handleError, requireAdmin, PRODUCT_EMBED } from '../_shared.js';

function slugify(s) { return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('products').select(PRODUCT_EMBED).order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const b = req.body || {};
      const { colors = [], sizes = [], images = [], ...fields } = b;
      const product = {
        name: fields.name, slug: fields.slug || slugify(fields.name),
        category_id: fields.category_id, description: fields.description || null,
        price: Number(fields.price), compare_at_price: fields.compare_at_price ? Number(fields.compare_at_price) : null,
        is_custom: !!fields.is_custom, is_published: fields.is_published !== false, stock: Number(fields.stock) || 0,
        featured: !!fields.featured,
      };
      const { data: created, error } = await supabase.from('products').insert(product).select().single();
      if (error) throw error;
      await insertChildren(supabase, created.id, colors, sizes, images);
      const { data: full } = await supabase.from('products').select(PRODUCT_EMBED).eq('id', created.id).single();
      return res.status(201).json(full);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}

export async function insertChildren(supabase, productId, colors, sizes, images) {
  if (colors && colors.length) {
    const rows = colors.map((c) => ({ product_id: productId, color_name: c.color_name, hex: c.hex, image_url: c.image_url || null, stock: Number(c.stock) || 0 }));
    await supabase.from('product_colors').insert(rows);
  }
  if (sizes && sizes.length) {
    const rows = sizes.map((s) => ({ product_id: productId, label: s.label, stock: Number(s.stock) || 0 }));
    await supabase.from('product_sizes').insert(rows);
  }
  if (images && images.length) {
    const rows = images.map((im, i) => ({ product_id: productId, url: im.url, type: im.type || 'image', position: im.position ?? i }));
    await supabase.from('product_images').insert(rows);
  }
}
