import handleCategories from './_routes/categories.js';
import handleConfig from './_routes/config.js';
import handleContact from './_routes/contact.js';
import handleDbWake from './_routes/db-wake.js';
import handleDeliveryZones from './_routes/delivery-zones.js';
import handleOrdersTrack from './_routes/orders-track.js';
import handleOrders from './_routes/orders.js';
import handleProducts from './_routes/products.js';
import handlePromotions from './_routes/promotions.js';
import handleSizeChart from './_routes/size-chart.js';
import handleUpload from './_routes/upload.js';

import handleAdminDeliveryZones from './_routes/admin/delivery-zones.js';
import handleAdminDeliveryZonesId from './_routes/admin/delivery-zones/[id].js';
import handleAdminOrders from './_routes/admin/orders.js';
import handleAdminOrdersId from './_routes/admin/orders/[id].js';
import handleAdminProducts from './_routes/admin/products.js';
import handleAdminProductsId from './_routes/admin/products/[id].js';
import handleAdminPromotions from './_routes/admin/promotions.js';
import handleAdminPromotionsId from './_routes/admin/promotions/[id].js';
import handleAdminSizeChart from './_routes/admin/size-chart.js';
import handleAdminSizeChartId from './_routes/admin/size-chart/[id].js';
import handleAdminStats from './_routes/admin/stats.js';
import handleAdminVerify from './_routes/admin/verify.js';

import handlePaymentsVerify from './_routes/payments/verify.js';
import handlePaymentsWebhook from './_routes/payments/webhook.js';

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');

  // Populate req.query with search params
  req.query = req.query || {};
  for (const [key, val] of url.searchParams.entries()) {
    if (req.query[key] === undefined) {
      req.query[key] = val;
    }
  }

  // Exact matching routes
  switch (pathname) {
    case 'categories': return handleCategories(req, res);
    case 'config': return handleConfig(req, res);
    case 'contact': return handleContact(req, res);
    case 'db-wake': return handleDbWake(req, res);
    case 'delivery-zones': return handleDeliveryZones(req, res);
    case 'orders-track': return handleOrdersTrack(req, res);
    case 'orders': return handleOrders(req, res);
    case 'products': return handleProducts(req, res);
    case 'promotions': return handlePromotions(req, res);
    case 'size-chart': return handleSizeChart(req, res);
    case 'upload': return handleUpload(req, res);
    case 'payments/verify': return handlePaymentsVerify(req, res);
    case 'payments/webhook': return handlePaymentsWebhook(req, res);
    case 'admin/delivery-zones': return handleAdminDeliveryZones(req, res);
    case 'admin/orders': return handleAdminOrders(req, res);
    case 'admin/products': return handleAdminProducts(req, res);
    case 'admin/promotions': return handleAdminPromotions(req, res);
    case 'admin/size-chart': return handleAdminSizeChart(req, res);
    case 'admin/stats': return handleAdminStats(req, res);
    case 'admin/verify': return handleAdminVerify(req, res);
  }

  // Dynamic routes (e.g. admin/products/:id)
  let match = pathname.match(/^admin\/delivery-zones\/([^/]+)$/);
  if (match) { req.query.id = match[1]; return handleAdminDeliveryZonesId(req, res); }

  match = pathname.match(/^admin\/orders\/([^/]+)$/);
  if (match) { req.query.id = match[1]; return handleAdminOrdersId(req, res); }

  match = pathname.match(/^admin\/products\/([^/]+)$/);
  if (match) { req.query.id = match[1]; return handleAdminProductsId(req, res); }

  match = pathname.match(/^admin\/promotions\/([^/]+)$/);
  if (match) { req.query.id = match[1]; return handleAdminPromotionsId(req, res); }

  match = pathname.match(/^admin\/size-chart\/([^/]+)$/);
  if (match) { req.query.id = match[1]; return handleAdminSizeChartId(req, res); }

  return res.status(404).json({ error: `API route not found: /api/${pathname}` });
}
