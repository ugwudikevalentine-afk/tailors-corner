import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatNaira } from '../lib/format';
import { DEFAULT_SIZE_CHART } from '../lib/constants';
import { MOCK_PRODUCTS, Product } from '../data/mockProducts';
import supabase, { isSupabaseConfigured } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import SizeGuide from '../components/SizeGuide';
import {
  Ruler,
  ShieldCheck,
  Clock,
  Sparkles,
  ChevronRight,
  Check,
  AlertCircle,
  Truck,
  RotateCcw,
} from 'lucide-react';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedColorIndex, setSelectedColorIndex] = useState<number>(0);

  // Sizing Mode: 'standard' (Option A) vs 'custom' (Option B)
  const [sizingMode, setSizingMode] = useState<'standard' | 'custom'>('standard');

  // Option A State: Standard Size (6-22) + Trouser Length
  const [selectedStandardSize, setSelectedStandardSize] = useState<number>(10);
  const [standardLengthInches, setStandardLengthInches] = useState<string>('42');

  // Option B State: 4 Custom Measurements (Waist, Hip, Lap, Trouser Length)
  const [customWaist, setCustomWaist] = useState<string>('');
  const [customHip, setCustomHip] = useState<string>('');
  const [customLap, setCustomLap] = useState<string>('');
  const [customLength, setCustomLength] = useState<string>('');

  // UI helpers
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string>('');
  const [addedToast, setAddedToast] = useState<boolean>(false);

  // Load product from local mock first or Supabase
  useEffect(() => {
    window.scrollTo(0, 0);

    const foundMock = MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
    if (foundMock) {
      setProduct(foundMock);
      setSelectedColorIndex(0);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setProduct(MOCK_PRODUCTS[0]);
      setLoading(false);
      return;
    }

    async function loadProduct() {
      try {
        const { data } = await supabase
          .from('products')
          .select('*')
          .or(`slug.eq.${slug},id.eq.${slug}`)
          .single();

        if (data) {
          setProduct({
            id: data.id,
            slug: data.slug || data.id,
            name: data.name,
            category: data.category,
            price: Number(data.price),
            compareAtPrice: data.compare_at_price ? Number(data.compare_at_price) : undefined,
            description: data.description || '',
            fabric: data.fabric || '',
            details: data.details || [],
            colors: data.colors || [],
            featured: data.featured,
            isNew: data.is_new,
            inStock: data.in_stock ?? true,
          });
        } else {
          setProduct(MOCK_PRODUCTS[0]);
        }
      } catch {
        setProduct(MOCK_PRODUCTS[0]);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF7FD] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="aspect-[3/4] bg-[#F3EAF6] rounded-2xl" />
            <div className="space-y-6">
              <div className="h-4 bg-[#F3EAF6] rounded w-1/4" />
              <div className="h-8 bg-[#F3EAF6] rounded w-3/4" />
              <div className="h-6 bg-[#F3EAF6] rounded w-1/3" />
              <div className="h-32 bg-[#F3EAF6] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FBF7FD] py-20 text-center">
        <h2 className="text-2xl font-serif text-[#22062C]">Garment Not Found</h2>
        <p className="text-sm text-[#6B5B72] mt-2 mb-6">
          The requested garment could not be located in our catalogue.
        </p>
        <Link
          to="/shop"
          className="px-6 py-3 bg-[#3E114D] text-white rounded-lg text-xs font-semibold uppercase tracking-wider"
        >
          Return to Collection
        </Link>
      </div>
    );
  }

  const activeColor = product.colors[selectedColorIndex] || {
    name: 'Standard',
    hex: '#3E114D',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80',
  };

  const handleAddToCart = () => {
    setValidationError('');

    if (sizingMode === 'standard') {
      const len = parseFloat(standardLengthInches);
      if (isNaN(len) || len < 30 || len > 54) {
        setValidationError('Please enter a realistic trouser length between 30 and 54 inches.');
        return;
      }

      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: activeColor.image,
        color: activeColor.name,
        sizingMode: 'standard',
        standardSize: selectedStandardSize,
        trouserLength: Number(standardLengthInches),
        quantity: 1,
      });
    } else {
      // Custom mode validation
      const w = parseFloat(customWaist);
      const h = parseFloat(customHip);
      const l = parseFloat(customLap);
      const len = parseFloat(customLength);

      if (isNaN(w) || isNaN(h) || isNaN(l) || isNaN(len)) {
        setValidationError('Please provide all 4 measurements (Waist, Hip, Lap, and Trouser Length) in inches.');
        return;
      }

      if (w < 20 || w > 60 || h < 26 || h > 70 || l < 14 || l > 40 || len < 30 || len > 54) {
        setValidationError('Please check your measurements. Ensure values are realistic in inches.');
        return;
      }

      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: activeColor.image,
        color: activeColor.name,
        sizingMode: 'custom',
        customMeasurements: {
          waist: w,
          hip: h,
          lap: l,
          trouserLength: len,
        },
        trouserLength: len,
        quantity: 1,
      });
    }

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3500);
  };

  return (
    <div className="bg-[#FBF7FD] min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-[#6B5B72] mb-6">
          <Link to="/" className="hover:text-[#3E114D] transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#EADCEC]" />
          <Link to="/shop" className="hover:text-[#3E114D] transition-colors">Shop</Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#EADCEC]" />
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#3E114D] transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#EADCEC]" />
          <span className="text-[#22062C] font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Exactly 1 Image per Color */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[3/4] bg-[#F3EAF6] rounded-2xl overflow-hidden border border-[#EADCEC] shadow-sm">
              <img
                src={activeColor.image}
                alt={`${product.name} in ${activeColor.name}`}
                className="w-full h-full object-cover object-top transition-opacity duration-300"
              />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <span className="bg-[#22062C]/90 backdrop-blur-sm text-[#EAC765] px-3 py-1 rounded-full text-[11px] font-medium tracking-wide">
                  {product.category}
                </span>
                {product.isNew && (
                  <span className="bg-[#3E114D] text-white px-3 py-1 rounded-full text-[11px] font-medium">
                    New In
                  </span>
                )}
              </div>
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-[#EADCEC] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: activeColor.hex }}
                  />
                  <span className="text-xs font-medium text-[#22062C]">
                    Colour: {activeColor.name}
                  </span>
                </div>
                <span className="text-[11px] text-[#6B5B72]">1 photo per swatch</span>
              </div>
            </div>

            {/* Tall Silhouette Highlight Card */}
            <div className="bg-[#F3EAF6] border border-[#EADCEC] rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-[#22062C] uppercase tracking-wider">
                  The Tall Cut Standard
                </h4>
                <p className="text-xs text-[#6B5B72] mt-1 leading-relaxed">
                  Every order is custom-crafted to your exact trouser length specification. No more high-water hems or compromised proportions.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Sizing & Purchasing */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Title & Price */}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold mb-1">
                The Tailors' Corner
              </p>
              <h1 className="text-2xl sm:text-3xl font-serif text-[#22062C] font-normal leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3 mt-3">
                <span className="text-2xl font-bold text-[#3E114D]">
                  {formatNaira(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-sm text-[#6B5B72] line-through">
                    {formatNaira(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#6B5B72] leading-relaxed">
              {product.description}
            </p>

            {/* Color Swatch Picker */}
            <div className="pt-2 border-t border-[#EADCEC]">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#22062C]">
                  Select Colour: <span className="text-[#3E114D] font-normal">{activeColor.name}</span>
                </label>
                <span className="text-[11px] text-[#6B5B72]">{product.colors.length} choices</span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {product.colors.map((c, idx) => {
                  const isSelected = idx === selectedColorIndex;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColorIndex(idx)}
                      className={`relative flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition-all ${
                        isSelected
                          ? 'border-[#3E114D] bg-[#F3EAF6] ring-1 ring-[#3E114D] text-[#3E114D] font-medium'
                          : 'border-[#EADCEC] bg-white text-[#6B5B72] hover:border-[#3E114D]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sizing Engine Selector (Option A vs Option B) */}
            <div className="pt-4 border-t border-[#EADCEC] space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#22062C]">
                  Sizing System
                </label>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="flex items-center gap-1 text-xs text-[#3E114D] hover:text-[#D4AF37] font-medium underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  View Size Guide (6–22)
                </button>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="grid grid-cols-2 p-1 bg-white rounded-xl border border-[#EADCEC]">
                <button
                  type="button"
                  onClick={() => setSizingMode('standard')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                    sizingMode === 'standard'
                      ? 'bg-[#3E114D] text-white shadow-sm'
                      : 'text-[#6B5B72] hover:text-[#22062C]'
                  }`}
                >
                  Option A: Standard + Length
                </button>
                <button
                  type="button"
                  onClick={() => setSizingMode('custom')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                    sizingMode === 'custom'
                      ? 'bg-[#3E114D] text-white shadow-sm'
                      : 'text-[#6B5B72] hover:text-[#22062C]'
                  }`}
                >
                  Option B: Custom Tailored
                </button>
              </div>

              {/* Sizing Options Body */}
              {sizingMode === 'standard' ? (
                /* OPTION A: Standard Size 6-22 + Trouser Length */
                <div className="bg-white p-4 rounded-xl border border-[#EADCEC] space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#22062C] mb-2">
                      1. Choose Your Standard Size (Authoritative 6–22):
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {DEFAULT_SIZE_CHART.map((s) => {
                        const isSelected = selectedStandardSize === s.size;
                        return (
                          <button
                            key={s.size}
                            type="button"
                            onClick={() => setSelectedStandardSize(s.size)}
                            className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                              isSelected
                                ? 'bg-[#3E114D] text-[#EAC765] border-[#3E114D] shadow-sm'
                                : 'bg-[#FBF7FD] text-[#22062C] border-[#EADCEC] hover:border-[#3E114D]'
                            }`}
                          >
                            Size {s.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Standard Trouser Length Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="standardLength" className="text-xs font-semibold text-[#22062C]">
                        2. Your Desired Trouser Length (Inches):
                      </label>
                      <span className="text-[11px] text-[#6B5B72]">Tall recommended: 42″–46″</span>
                    </div>
                    <div className="relative">
                      <input
                        id="standardLength"
                        type="number"
                        step="0.5"
                        min="30"
                        max="54"
                        value={standardLengthInches}
                        onChange={(e) => setStandardLengthInches(e.target.value)}
                        placeholder="e.g. 43.5"
                        className="w-full bg-[#FBF7FD] border border-[#EADCEC] rounded-lg px-3 py-2.5 text-xs text-[#22062C] focus:outline-none focus:border-[#3E114D] focus:ring-1 focus:ring-[#3E114D]"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-[#6B5B72] pointer-events-none">
                        inches
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B5B72] mt-1.5">
                      Measure from your natural waistline down to the desired hem point on your shoe.
                    </p>
                  </div>
                </div>
              ) : (
                /* OPTION B: 4-Point Custom Measurements */
                <div className="bg-white p-4 rounded-xl border border-[#EADCEC] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#3E114D] font-medium pb-2 border-b border-[#EADCEC]">
                    <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                    Bespoke Sizing: Enter your 4 precise body specs (in inches)
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#22062C] mb-1">
                        Waist (inches) *
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={customWaist}
                        onChange={(e) => setCustomWaist(e.target.value)}
                        placeholder="e.g. 29"
                        className="w-full bg-[#FBF7FD] border border-[#EADCEC] rounded-lg px-3 py-2 text-xs text-[#22062C] focus:outline-none focus:border-[#3E114D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#22062C] mb-1">
                        Hip (inches) *
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={customHip}
                        onChange={(e) => setCustomHip(e.target.value)}
                        placeholder="e.g. 41"
                        className="w-full bg-[#FBF7FD] border border-[#EADCEC] rounded-lg px-3 py-2 text-xs text-[#22062C] focus:outline-none focus:border-[#3E114D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#22062C] mb-1">
                        Lap / Thigh (inches) *
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={customLap}
                        onChange={(e) => setCustomLap(e.target.value)}
                        placeholder="e.g. 24"
                        className="w-full bg-[#FBF7FD] border border-[#EADCEC] rounded-lg px-3 py-2 text-xs text-[#22062C] focus:outline-none focus:border-[#3E114D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#22062C] mb-1">
                        Trouser Length (inches) *
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={customLength}
                        onChange={(e) => setCustomLength(e.target.value)}
                        placeholder="e.g. 44"
                        className="w-full bg-[#FBF7FD] border border-[#EADCEC] rounded-lg px-3 py-2 text-xs text-[#22062C] focus:outline-none focus:border-[#3E114D]"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-[#6B5B72] pt-1">
                    Please use a snug tape measure without pulling too tightly. All custom garments are cut according to these dimensions.
                  </p>
                </div>
              )}

              {/* Validation Warning */}
              {validationError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-xs border border-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}
            </div>

            {/* Production Timeline Guarantee Notice */}
            <div className="p-3.5 bg-[#F3EAF6] rounded-xl border border-[#EADCEC] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#3E114D]">
                <Clock className="w-4 h-4 text-[#D4AF37]" />
                <span>Production Window: 5–7 Business Days</span>
              </div>
              <p className="text-[11px] text-[#6B5B72] leading-relaxed">
                Hand-cut and assembled in our Ota atelier. Production begins immediately <strong>after owner review and measurement approval</strong>.
              </p>
            </div>

            {/* Add to Bag CTA */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-4 bg-[#3E114D] hover:bg-[#22062C] text-[#EAC765] font-semibold text-xs uppercase tracking-widest rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                Add to Bag • {formatNaira(product.price)}
              </button>

              {addedToast && (
                <div className="flex items-center justify-between p-3 bg-[#22062C] text-[#EAC765] rounded-xl text-xs border border-[#D4AF37]/40 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#D4AF37]" />
                    <span>Garment added with your custom specifications!</span>
                  </div>
                  <Link
                    to="/cart"
                    className="underline text-white hover:text-[#EAC765] font-semibold"
                  >
                    View Bag
                  </Link>
                </div>
              )}
            </div>

            {/* Confidence Pillars */}
            <div className="pt-4 border-t border-[#EADCEC] grid grid-cols-2 gap-3 text-xs text-[#6B5B72]">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#22062C] block">Verified Atelier Cut</span>
                  <span>Reviewed prior to cutting</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#22062C] block">Nationwide Delivery</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <RotateCcw className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#22062C] block">14-Day Reporting</span>
                  <span>Atelier production coverage</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#22062C] block">Tall-First Fit</span>
                  <span>Proportioned for length</span>
                </div>
              </div>
            </div>

            {/* Garment Details & Fabric Accordion */}
            <div className="pt-4 border-t border-[#EADCEC] space-y-3">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#22062C] mb-1.5">
                  Fabric & Composition
                </h3>
                <p className="text-xs text-[#6B5B72]">{product.fabric}</p>
              </div>

              {product.details && product.details.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#22062C] mb-1.5">
                    Construction Details
                  </h3>
                  <ul className="space-y-1 text-xs text-[#6B5B72]">
                    {product.details.map((d, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-[#D4AF37] mt-0.5">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Authoritative Size Guide Modal (Sizes 6-22) */}
      <SizeGuide isOpen={showSizeGuide} onClose={() => setShowSizeGuide(false)} />
    </div>
  );
}