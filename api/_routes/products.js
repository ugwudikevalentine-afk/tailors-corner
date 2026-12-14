import supabase from './_db-client.js';
import { cors, preflight, handleError, PRODUCT_EMBED } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const { slug, category, q, sort, featured, custom, limit } = req.query;

    // Single product by slug (published only on public route)
    if (slug) {
      const { data, error } = await supabase.from('products').select(PRODUCT_EMBED).eq('slug', slug).eq('is_published', true).maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Product not found' });
      return res.status(200).json(data);
    }

    let query = supabase.from('products').select(PRODUCT_EMBED).eq('is_published', true);

    if (category) {
      const { data: cat } = await supabase.from('categories').select('id').eq('slug', category).maybeSingle();
      if (cat) query = query.eq('category_id', cat.id);
    }
    if (q) query = query.ilike('name', `%${q}%`);
    if (featured === 'true') query = query.eq('featured', true);
    if (custom === 'true') query = query.eq('is_custom', true);

    if (sort === 'price-asc') query = query.order('price', { ascending: true });
    else if (sort === 'price-desc') query = query.order('price', { ascending: false });
    else if (sort === 'newest') query = query.order('created_at', { ascending: false });
    else query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });

    if (limit) query = query.limit(Number(limit));

    const { data, error } = await query;
    if (error) throw error;
    return res.status(200).json(data);
  } catch (err) { handleError(res, err); }
}
