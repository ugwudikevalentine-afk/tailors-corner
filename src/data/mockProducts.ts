export interface ProductColor {
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: 'Corporate Pants' | 'Jorts' | 'Joggers' | 'Tailored Shorts';
  category_id?: string;
  price: number;
  compare_at_price?: number;
  compareAtPrice?: number;
  description: string;
  fabric: string;
  details: string[];
  colors: ProductColor[];
  featured?: boolean;
  is_new?: boolean;
  isNew?: boolean;
  in_stock?: boolean;
  inStock?: boolean;
  stock?: number;
  is_custom?: boolean;
  is_published?: boolean;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    slug: 'the-executive-tall-pleated-trouser',
    name: 'The Executive Tall Pleated Trouser',
    category: 'Corporate Pants',
    category_id: 'cat-corporate',
    price: 38000,
    compare_at_price: 45000,
    compareAtPrice: 45000,
    description: 'Precision-tailored for a commanding corporate presence. Built with generous leg length, structured double pleats, and a comfortable high-rise waistband that sits comfortably all day.',
    fabric: 'Premium Tropical Wool Blend (90% Wool, 10% Spandex for gentle stretch)',
    details: [
      'Engineered with extra inseam length specifically for tall silhouettes',
      'Dual front pleats with crisp center press',
      'Concealed zip fly with hook-and-bar closure',
      'Deep functional side pockets and rear welt pockets',
      'Reinforced crotch seam for extended durability',
    ],
    colors: [
      {
        name: 'Plum Noir',
        hex: '#3E114D',
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Slate Charcoal',
        hex: '#2C302E',
        image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Warm Camel',
        hex: '#C19A6B',
        image: 'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: true,
    is_new: true,
    isNew: true,
    in_stock: true,
    inStock: true,
    stock: 50,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-002',
    slug: 'the-savile-high-waisted-wide-leg',
    name: 'The Savile High-Waisted Wide-Leg',
    category: 'Corporate Pants',
    category_id: 'cat-corporate',
    price: 42000,
    description: 'A striking statement piece designed with an elongating high waist and sweeping wide-leg drape. Perfectly balanced for long strides and tall heights.',
    fabric: 'Ultra-Fine Crepe Poly-Viscose with elegant fluid drape',
    details: [
      'Ultra-high waist with 2-inch reinforced waistband',
      'Full floor-skimming length with 3-inch hem allowance',
      'Streamlined front with invisible side-pocket integration',
      'Breathable, wrinkle-resistant luxury fabrication',
    ],
    colors: [
      {
        name: 'Deep Violet',
        hex: '#22062C',
        image: 'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Oatmeal Crepe',
        hex: '#EADDCF',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: true,
    is_new: false,
    in_stock: true,
    inStock: true,
    stock: 45,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-003',
    slug: 'the-raw-edge-tall-denim-jort',
    name: 'The Raw-Edge Tall Denim Jort',
    category: 'Jorts',
    category_id: 'cat-jorts',
    price: 26000,
    description: 'The definitive summer denim essential. Cut below the knee for tall frames with an authentic raw-edge distress hem and relaxed thigh silhouette.',
    fabric: '13oz 100% Rigid Ring-Spun Cotton Denim',
    details: [
      'Below-knee tall proportion fit (24-inch outseam average)',
      'Subtle hand-frayed raw hem edge',
      'Custom gold-tone brass hardware and rivets',
      'Classic 5-pocket utility construction',
    ],
    colors: [
      {
        name: 'Vintage Indigo',
        hex: '#3A506B',
        image: 'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Washed Black',
        hex: '#232323',
        image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: true,
    is_new: true,
    isNew: true,
    in_stock: true,
    inStock: true,
    stock: 60,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-004',
    slug: 'the-pleated-denim-city-jort',
    name: 'The Pleated Denim City Jort',
    category: 'Jorts',
    category_id: 'cat-jorts',
    price: 28500,
    description: 'Where streetwear attitude meets bespoke tailoring. Features single front pleats and a clean cuffed hem crafted from premium lightweight rinsed denim.',
    fabric: '11oz Soft-Wash Slub Denim (98% Cotton, 2% Elastane)',
    details: [
      'Tailored waist with front pleat detail',
      'Clean stitched hem with 1.5-inch turn-up',
      'Roomy hip and thigh profile',
      'Deep pocket bags designed to fit large smartphones',
    ],
    colors: [
      {
        name: 'Light Bleach Wash',
        hex: '#A3BDD4',
        image: 'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Dark Rinse',
        hex: '#1B263B',
        image: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: false,
    in_stock: true,
    inStock: true,
    stock: 35,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-005',
    slug: 'the-heavyweight-tall-fleece-jogger',
    name: 'The Heavyweight Tall Fleece Jogger',
    category: 'Joggers',
    category_id: 'cat-joggers',
    price: 32000,
    compare_at_price: 36000,
    compareAtPrice: 36000,
    description: 'Built for tall comfort without the high-water look. Premium 420 GSM brushed fleece with generous leg length that stacks cleanly above your footwear.',
    fabric: '420 GSM 100% Organic Heavyweight Cotton Fleece',
    details: [
      'Extended 34–38 inch custom inseam options for tall frames',
      'Thick ribbed ankle cuffs that retain shape over time',
      'Deep zippered security pockets inside side seams',
      'Gold-tipped cotton flat drawstring with eyelets',
    ],
    colors: [
      {
        name: 'Plum Heather',
        hex: '#4A255B',
        image: 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Sandstone Marl',
        hex: '#D0C3B2',
        image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Pitch Black',
        hex: '#171717',
        image: 'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: true,
    in_stock: true,
    inStock: true,
    stock: 40,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-006',
    slug: 'the-sartorial-interlock-travel-jogger',
    name: 'The Sartorial Interlock Travel Jogger',
    category: 'Joggers',
    category_id: 'cat-joggers',
    price: 34000,
    description: 'The polished airport and lounge staple. Clean permanent pintuck front seam with premium structured interlock knit that never bags out at the knees.',
    fabric: 'Double-Knit Interlock Poly-Rayon Blend',
    details: [
      'Permanent stitched front vertical pintuck creases',
      'Clean tailored waistband with internal drawcord',
      'Tapered tall fit with minimal stacking',
      'Quick-drying and crease-resistant travel build',
    ],
    colors: [
      {
        name: 'Oat Milk',
        hex: '#EFE7DA',
        image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Charcoal Grey',
        hex: '#2B2B2C',
        image: 'https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: false,
    in_stock: true,
    inStock: true,
    stock: 25,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-007',
    slug: 'the-sartorial-linen-blend-short',
    name: 'The Sartorial Linen-Blend Short',
    category: 'Tailored Shorts',
    category_id: 'cat-shorts',
    price: 25000,
    description: 'Refined warm-weather dressing. Crafted from a breathable linen-cotton weave with double forward pleats and an extended waistband tab.',
    fabric: '55% French Linen, 45% Combed Cotton',
    details: [
      'Extended Gurkha-inspired waist tab closure',
      'Tailored mid-thigh/knee drop proportioned for tall frames',
      'Slanted side trouser pockets and dual buttoned rear pockets',
      'Pre-washed fabric to prevent post-wash shrinkage',
    ],
    colors: [
      {
        name: 'Natural Flax',
        hex: '#D7CBBA',
        image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Forest Moss',
        hex: '#2D3A29',
        image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: true,
    in_stock: true,
    inStock: true,
    stock: 30,
    is_custom: true,
    is_published: true,
  },
  {
    id: 'prod-008',
    slug: 'the-riviera-pleated-bermuda-short',
    name: 'The Riviera Pleated Bermuda Short',
    category: 'Tailored Shorts',
    category_id: 'cat-shorts',
    price: 27500,
    description: 'An elevated Bermuda silhouette with clean architectural lines. Designed with extra rise and balanced length for effortless elegance in the tropics.',
    fabric: 'High-Twist Wool & Cotton Gabardine',
    details: [
      'Tailored knee-length drop with clean 2-inch hem',
      'Double pleats providing fluid movement',
      'Side waist adjusters with gold brass buckles',
      'Satin-lined waistband for skin comfort',
    ],
    colors: [
      {
        name: 'Regal Plum',
        hex: '#3E114D',
        image: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=1000&q=80',
      },
      {
        name: 'Crisp Ivory',
        hex: '#F9F7F2',
        image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=80',
      },
    ],
    featured: false,
    in_stock: true,
    inStock: true,
    stock: 30,
    is_custom: true,
    is_published: true,
  },
];