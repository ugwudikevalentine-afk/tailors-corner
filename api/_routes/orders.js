import supabase from './_db-client.js';
import { cors, preflight, handleError, paystackReady, paystackInitialize, sendEmail, genOrderNumber, genPaymentRef, appOrigin } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { customer = {}, items = [], deliveryZoneId } = req.body || {};
    const { name, email, phone, address, city, state, country, note } = customer;

    if (!name || !email || !phone || !address || !city || !state || !country)
      return res.status(400).json({ error: 'Missing required customer fields' });
    if (!items || items.length === 0)
      return res.status(400).json({ error: 'Cart is empty' });
    if (!/\S+@\S+\.\S+/.test(email))
      return res.status(400).json({ error: 'Invalid email' });

    // Soft duplicate guard: same email, pending_payment, within last 2 minutes
    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { data: recent } = await supabase.from('orders')
      .select('id, order_number').eq('email', email)
      .eq('status', 'pending_payment').gt('created_at', twoMinAgo).limit(1);
    if (recent && recent.length > 0) {
      const { data: existing } = await supabase.from('orders')
        .select('*, items:order_items(*)').eq('id', recent[0].id).single();
      if (existing) return res.status(200).json({ ...existing, paystackConfigured: paystackReady(), duplicate: true });
    }

    // Recompute prices from DB (never trust client prices)
    const ids = items.map((i) => i.productId).filter(Boolean);
    const { data: prods } = await supabase.from('products').select('id, price, name, is_custom').in('id', ids);
    const priceMap = {};
    (prods || []).forEach((p) => { priceMap[p.id] = p; });

    let subtotal = 0;
    const orderItems = items.map((it) => {
      const p = priceMap[it.productId];
      const unit = p ? Number(p.price) : 0;
      subtotal += unit * it.quantity;
      return {
        product_id: it.productId || null,
        product_name: p?.name || it.productName || 'Product',
        color: it.color || null,
        size: it.size || null,
        quantity: it.quantity,
        unit_price: unit,
        is_custom: !!(it.isCustom || p?.is_custom),
        measurements: it.measurements || null,
      };
    });

    // Delivery fee from configured zone (no free delivery rule; owner sets fee)
    let deliveryFee = 0;
    if (deliveryZoneId) {
      const { data: zone } = await supabase.from('delivery_zones').select('id, fee').eq('id', deliveryZoneId).maybeSingle();
      if (zone) deliveryFee = Number(zone.fee);
    }
    const total = subtotal + deliveryFee;

    // Insert order with unique order_number
    let order = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const orderNumber = genOrderNumber();
      const { data, error } = await supabase.from('orders').insert({
        order_number: orderNumber,
        customer_name: name, email, phone,
        address, city, state, country, note: note || null,
        subtotal, delivery_fee: deliveryFee, discount: 0, total,
        status: 'pending_payment', payment_status: 'pending',
        delivery_zone_id: deliveryZoneId || null,
      }).select().single();
      if (error) {
        if (String(error.message).includes('duplicate') || error.code === '23505') continue;
        throw error;
      }
      order = data; break;
    }
    if (!order) throw new Error('Could not create order');

    // Insert items
    orderItems.forEach((oi) => { oi.order_id = order.id; });
    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) throw itemsError;

    // Payment: Paystack hosted checkout when configured
    let authorizationUrl = null;
    let paystackConfigured = paystackReady();
    if (paystackConfigured) {
      const ref = genPaymentRef(order.order_number);
      await supabase.from('orders').update({ payment_ref: ref }).eq('id', order.id);
      const origin = appOrigin(req);
      const callback_url = `${origin}/order/${order.order_number}`;
      const meta = {
        order_id: order.id, order_number: order.order_number,
        custom_fields: [
          { display_name: 'Order', variable_name: 'order', value: order.order_number },
          { display_name: 'Total', variable_name: 'total', value: `NGN ${total}` },
        ],
      };
      const ps = await paystackInitialize({ email, amount: total, reference: ref, callback_url, metadata: meta });
      if (ps && ps.status && ps.data && ps.data.authorization_url) {
        authorizationUrl = ps.data.authorization_url;
      } else {
        paystackConfigured = false;
      }
    }

    // Fetch full order with items for response
    const { data: full } = await supabase.from('orders').select('*, items:order_items(*)').eq('id', order.id).single();

    // Best-effort confirmation email
    await sendEmail({
      to: email,
      subject: `Order received — ${order.order_number}`,
      html: `<p>Hi ${name},</p><p>Thank you for your order <strong>${order.order_number}</strong>.</p><p>Total: ₦${total.toLocaleString('en-NG')} (subtotal ₦${subtotal.toLocaleString('en-NG')} + delivery ₦${deliveryFee.toLocaleString('en-NG')}).</p><p>${paystackConfigured ? 'Complete payment to confirm your order.' : 'Your order has been placed and is awaiting payment confirmation. Online card payment will be available once the owner’s Paystack account is verified.'}</p><p>You can track your order at ${appOrigin(req)}/track using your order number and email.</p>`,
    }).catch(() => {});

    return res.status(201).json({ ...full, paystackConfigured, authorizationUrl });
  } catch (err) { handleError(res, err); }
}
