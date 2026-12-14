import supabase from './_db-client.js';

export function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function preflight(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
}

export function handleError(res, err) {
  console.error('API error:', err);
  res.status(500).json({ error: err.message || 'Server error' });
}

export function isAdminEmail(email) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS || 'silviaugwudike@yahoo.com')
    .toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  return list.includes(email.toLowerCase());
}

export async function getAdminUser(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  const email = (data.user.email || '').toLowerCase();
  const { data: row } = await supabase.from('admins').select('id').eq('email', email).limit(1);
  if (row && row.length > 0) return data.user;
  if (isAdminEmail(email)) return data.user;
  return null;
}

export async function requireAdmin(req, res) {
  const user = await getAdminUser(req);
  if (!user) { cors(res); res.status(401).json({ error: 'Unauthorized' }); return null; }
  return user;
}

export function paystackReady() {
  return !!process.env.PAYSTACK_SECRET_KEY;
}

export function appOrigin(req) {
  if (process.env.PAYSTACK_CALLBACK_URL) return process.env.PAYSTACK_CALLBACK_URL.replace(/\/$/, '');
  if (req.headers.origin) return req.headers.origin.replace(/\/$/, '');
  if (req.headers.referer) { try { return new URL(req.headers.referer).origin; } catch {} }
  return 'https://' + (req.headers.host || 'localhost');
}

export async function paystackInitialize({ email, amount, reference, callback_url, metadata }) {
  const r = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, amount: Math.round(amount * 100), reference, callback_url, metadata }),
  });
  return r.json();
}

export async function paystackVerify(reference) {
  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  });
  return r.json();
}

export async function markOrderPaid(orderNumber) {
  // Idempotent: only transitions unpaid orders, leaves already-advanced ones alone.
  const { data: order } = await supabase.from('orders').select('id, status, payment_status, email, customer_name, total').eq('order_number', orderNumber).maybeSingle();
  if (!order) return null;
  if (order.payment_status === 'paid') return order;
  const { data, error } = await supabase.from('orders')
    .update({ payment_status: 'paid', status: 'awaiting_review' })
    .eq('id', order.id).select('*').single();
  if (error) throw error;
  await sendEmail({
    to: order.email,
    subject: `Payment confirmed — ${orderNumber}`,
    html: `<p>Hi ${order.customer_name},</p><p>Your payment of ₦${Number(order.total).toLocaleString('en-NG')} for order <strong>${orderNumber}</strong> has been confirmed. Your order is now awaiting the owner's review and approval before production begins.</p>`,
  }).catch(() => {});
  return data;
}

export async function sendEmail({ to, subject, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.log('[email] (no RESEND_API_KEY) would send to', to, ':', subject); return false; }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'The Tailors\u2019 Corner <orders@tailorscorner.ng>', to, subject, html }),
    });
    return r.ok;
  } catch (e) { console.error('[email] error', e); return false; }
}

export function genOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TCC-${ymd}-${rand}`;
}

export function genPaymentRef(orderNumber) {
  return `${orderNumber}-${Date.now().toString(36).toUpperCase()}`;
}

export const PRODUCT_EMBED = '*, category:categories(*), colors:product_colors(*), sizes:product_sizes(*), images:product_images(*)';
