export const BRAND = {
  name: "The Tailors' Corner",
  slogan: "Everybody deserves a perfect fit. Especially the tall ones.",
  phone: "08103997429",
  phoneIntl: "2348103997429",
  whatsappPhone: "2348103997429",
  email: "silviaugwudike@yahoo.com",
  location: "Ota, Ogun State, Nigeria",
  address: "Ota, Ogun State, Nigeria",
  tiktok: "The Tailors corner",
  tiktokDisplay: "The Tailors corner",
  productionDaysMin: 5,
  productionDaysMax: 7,
  productionDays: "5–7 business days (begins after owner review & measurement approval)",
  reportingWindow: "14-day window for production/atelier errors",
};

export const CATEGORIES = [
  'All',
  'Corporate Pants',
  'Jorts',
  'Joggers',
  'Tailored Shorts',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface DefaultSizeChartEntry {
  size: number;
  uk_size: number;
  label?: number | string;
  bust: number;
  waist: number;
  hip: number;
  hips?: number;
  trouser_length: number;
  trouserLength?: number;
  length: number;
}

// Authoritative ugeebyugeefy 6–22 sizing in inches
export const DEFAULT_SIZE_CHART: DefaultSizeChartEntry[] = [
  { size: 6,  uk_size: 6,  label: 6,  bust: 34,   waist: 26,   hip: 37.5, hips: 37.5, trouser_length: 40.5, trouserLength: 40.5, length: 40.5 },
  { size: 8,  uk_size: 8,  label: 8,  bust: 36,   waist: 28.5, hip: 38,   hips: 38,   trouser_length: 41,   trouserLength: 41,   length: 41 },
  { size: 10, uk_size: 10, label: 10, bust: 37,   waist: 30,   hip: 40,   hips: 40,   trouser_length: 41.5, trouserLength: 41.5, length: 41.5 },
  { size: 12, uk_size: 12, label: 12, bust: 38.5, waist: 31,   hip: 41,   hips: 41,   trouser_length: 42,   trouserLength: 42,   length: 42 },
  { size: 14, uk_size: 14, label: 14, bust: 40,   waist: 33,   hip: 43,   hips: 43,   trouser_length: 43,   trouserLength: 43,   length: 43 },
  { size: 16, uk_size: 16, label: 16, bust: 42.5, waist: 35,   hip: 45,   hips: 45,   trouser_length: 44,   trouserLength: 44,   length: 44 },
  { size: 18, uk_size: 18, label: 18, bust: 44.5, waist: 37,   hip: 47,   hips: 47,   trouser_length: 45,   trouserLength: 45,   length: 45 },
  { size: 20, uk_size: 20, label: 20, bust: 46.5, waist: 39,   hip: 49,   hips: 49,   trouser_length: 46,   trouserLength: 46,   length: 46 },
  { size: 22, uk_size: 22, label: 22, bust: 48,   waist: 41,   hip: 51.5, hips: 51.5, trouser_length: 46,   trouserLength: 46,   length: 46 },
];

export const NG_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
];

export interface OrderStatusInfo {
  key: string;
  label: string;
  desc: string;
  description: string;
  tone: string;
  color?: string;
}

export const ORDER_STATUSES: Record<string, OrderStatusInfo> = {
  placed: {
    key: 'placed',
    label: 'Order Placed',
    desc: 'Awaiting atelier review',
    description: 'Awaiting atelier review',
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  awaiting_review: {
    key: 'awaiting_review',
    label: 'Awaiting Atelier Review',
    desc: 'Owner reviewing specs',
    description: 'Owner reviewing specs',
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  confirmed: {
    key: 'confirmed',
    label: 'Approved & Confirmed',
    desc: 'Measurements verified by owner',
    description: 'Measurements verified by owner',
    tone: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  in_production: {
    key: 'in_production',
    label: 'In Production',
    desc: 'Handcrafted in Ota atelier',
    description: 'Handcrafted in Ota atelier',
    tone: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  quality_check: {
    key: 'quality_check',
    label: 'Quality & Fit Check',
    desc: 'Inspecting seams and length',
    description: 'Inspecting seams and length',
    tone: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  ready_for_dispatch: {
    key: 'ready_for_dispatch',
    label: 'Ready for Dispatch',
    desc: 'Packaged for courier',
    description: 'Packaged for courier',
    tone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  dispatched: {
    key: 'dispatched',
    label: 'Dispatched / In Transit',
    desc: 'On its way to delivery address',
    description: 'On its way to delivery address',
    tone: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  delivered: {
    key: 'delivered',
    label: 'Delivered',
    desc: 'Delivered successfully',
    description: 'Delivered successfully',
    tone: 'bg-green-50 text-green-800 border-green-200',
  },
};

export const ORDER_STATUS_LIST = Object.values(ORDER_STATUSES);
export const STATUS_ORDER = Object.keys(ORDER_STATUSES);