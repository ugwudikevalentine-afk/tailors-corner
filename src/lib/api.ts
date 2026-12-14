import supabase from './supabase';

const BASE = '/api';

async function req<T = any>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, opts);
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const j = await res.json(); msg = j.error || j.message || msg; } catch { /* ignore */ }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export interface Category {
  id: number; name: string; slug: string; description: string | null; sort_order: number;
}
export interface ProductColor {
  id: number; product_id: number; color_name: string; hex: string | null; image_url: string | null; stock: number;
}
export interface ProductSize {
  id: number; product_id: number; label: string; stock: number;
}
export interface ProductImage {
  id: number; product_id: number; url: string; type: string; position: number;
}
export interface Product {
  id: number; category_id: number; name: string; slug: string; description: string | null;
  price: number; compare_at_price: number | null; is_custom: boolean; is_published: boolean;
  stock: number; featured: boolean; created_at?: string;
  category?: Category;
  colors?: ProductColor[];
  sizes?: ProductSize[];
  images?: ProductImage[];
}
export interface DeliveryZone {
  id: number; name: string; fee: number; description: string | null; active: boolean;
}
export interface SizeChartRow {
  id: number; label: string; waist: string | null; hips: string | null; lap: string | null;
  length: string | null; notes: string | null; sort_order: number;
}
export interface Promotion {
  id: number; title: string; description: string | null; banner_text: string | null; active: boolean;
}
export interface AppConfig {
  paystackConfigured: boolean;
  announcement: string | null;
  whatsappNumber: string;
  email: string;
  phone: string;
  address: string;
  productionDaysMin: number;
  productionDaysMax: number;
}

export interface Measurements {
  chartSize?: string; desiredLength?: string;
  waist?: string; hips?: string; lap?: string; length?: string;
}
export interface CartItem {
  productId: number; slug: string; name: string; price: number; image: string;
  colorName?: string; colorHex?: string; size?: string; quantity: number;
  isCustom: boolean; measurements?: Measurements;
}

export interface OrderItem {
  id: number; order_id: number; product_id: number | null; product_name: string;
  color: string | null; size: string | null; quantity: number; unit_price: number;
  is_custom: boolean; measurements: Measurements | null;
}
export interface Order {
  id: number; order_number: string; customer_name: string; email: string; phone: string;
  address: string; city: string; state: string; country: string; note: string | null;
  subtotal: number; delivery_fee: number; discount: number; total: number;
  status: string; payment_status: string; payment_ref: string | null; payment_method: string | null;
  courier: string | null; tracking_number: string | null; created_at: string; updated_at: string;
  items?: OrderItem[];
}

/* ---- public storefront ---- */
export const getProducts = (params?: Record<string, string>) =>
  req<Product[]>(`/products${params ? '?' + new URLSearchParams(params).toString() : ''}`);
export const getProduct = (slug: string) =>
  req<Product>(`/products?slug=${encodeURIComponent(slug)}`);
export const getCategories = () => req<Category[]>('/categories');
export const getDeliveryZones = () => req<DeliveryZone[]>('/delivery-zones');
export const getSizeChart = () => req<SizeChartRow[]>('/size-chart');
export const getPromotions = () => req<Promotion[]>('/promotions');
export type CreateOrderResponse = Order & {
  paystackConfigured?: boolean;
  authorizationUrl?: string | null;
  duplicate?: boolean;
};
export const createOrder = (payload: any) =>
  req<CreateOrderResponse>('/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
export const trackOrder = (order_number: string, email: string) =>
  req<Order>('/orders-track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_number, email }) });
export const verifyPayment = (reference: string) =>
  req<any>(`/payments/verify?reference=${encodeURIComponent(reference)}`);

let _cfg: AppConfig | null = null;
export async function getConfigCached(): Promise<AppConfig> {
  if (_cfg) return _cfg;
  _cfg = await req<AppConfig>('/config');
  return _cfg;
}
export const resetConfigCache = () => { _cfg = null; };

/* ---- admin (token attached) ---- */
async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  return t ? { Authorization: `Bearer ${t}` } : {};
}
export const adminGet = <T = any>(path: string) =>
  authHeaders().then((h) => req<T>(path, { headers: h }));
export const adminPost = <T = any>(path: string, body?: any) =>
  authHeaders().then((h) => req<T>(path, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) }));
export const adminPut = <T = any>(path: string, body: any) =>
  authHeaders().then((h) => req<T>(path, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
export const adminDelete = <T = any>(path: string, body?: any) =>
  authHeaders().then((h) => req<T>(path, { method: 'DELETE', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) }));
export const adminUpload = async (file: File): Promise<{ url: string }> => {
  const reader = new FileReader();
  return new Promise((resolve, reject) => {
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const h = await authHeaders();
      try {
        const res = await fetch(`${BASE}/upload`, {
          method: 'POST',
          headers: { ...h, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, fileBase64: base64, contentType: file.type }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Upload failed');
        resolve({ url: json.url });
      } catch (e) { reject(e); }
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
};
