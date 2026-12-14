import supabase from './_db-client.js';
import { cors, preflight, handleError, paystackReady } from './_shared.js';

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  try {
    const { data: rows } = await supabase.from('settings').select('key, value');
    const map = {};
    (rows || []).forEach((r) => { map[r.key] = r.value; });
    res.status(200).json({
      paystackConfigured: paystackReady(),
      announcement: map.announcement || null,
      whatsappNumber: map.whatsapp_number || '2348103997429',
      email: map.email || 'silviaugwudike@yahoo.com',
      phone: map.phone || '08103997429',
      address: map.address || 'Ota, Ogun State, Nigeria',
      productionDaysMin: Number(map.production_days_min) || 5,
      productionDaysMax: Number(map.production_days_max) || 7,
    });
  } catch (err) { handleError(res, err); }
}
