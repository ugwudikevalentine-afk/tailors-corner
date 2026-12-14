import supabase from '../../db-client.js';
import { cors, preflight, handleError, requireAdmin, PRODUCT_EMBED } from '../../_shared.js';
import { insertChildren } from '../products.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const { id } = req.query;
  try {
    if (req.method === 'GET') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const { data, error } = await supabase.from('products').select(PRODUCT_EMBED).eq('id', id).single();
      if (error) return res.status(404).json({ error: 'Product not found' });
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      const b = req.body || {};
      const { colors, sizes, images, ...fields } = b;
      const update = {};
      ['name', 'slug', 'category_id', 'description', 'price', 'compare_at_price', 'is_custom', 'is_published', 'stock', 'featured'].forEach((k) => {
        if (k in fields) update[k] = fields[k];
      });
      if ('price' in update) update.price = Number(update.price);
      if ('compare_at_price' in update) update.compare_at_price = update.compare_at_price ? Number(update.compare_at_price) : null;
      if ('stock' in update) update.stock = Number(update.stock) || 0;
      if ('category_id' in update) update.category_id = Number(update.category_id);
      const { error } = await supabase.from('products').update(update).eq('id', id);
      if (error) throw error;

      if (colors !== undefined || sizes !== undefined || images !== undefined) {
        await Promise.all([
          supabase.from('product_colors').delete().eq('product_id', id),
          supabase.from('product_sizes').delete().eq('product_id', id),
          supabase.from('product_images').delete().eq('product_id', id),
        ]);
        await insertChildren(supabase, id, colors || [], sizes || [], images || []);
      }
      const { data: full } = await supabase.from('products').select(PRODUCT_EMBED).eq('id', id).single();
      return res.status(200).json(full);
    }
    if (req.method === 'DELETE') {
      const user = await requireAdmin(req, res);
      if (!user) return;
      await supabase.from('product_colors').delete().eq('product_id', id);
      await supabase.from('product_sizes').delete().eq('product_id', id);
      await supabase.from('product_images').delete().eq('product_id', id);
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { handleError(res, err); }
}
