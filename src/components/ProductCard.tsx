import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatNaira } from '../lib/format';
import { Sparkles } from 'lucide-react';

export interface ProductColor {
  name: string;
  hex: string;
  image: string;
}

export interface ProductCardProps {
  product: any;
  className?: string;
}

export default function ProductCard({ product, className = '' }: ProductCardProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);

  // Normalize colors & image
  const colors: ProductColor[] =
    product.colors && product.colors.length > 0
      ? product.colors
      : [
          {
            name: 'Standard',
            hex: '#3E114D',
            image:
              product.image ||
              (product.images && product.images[0]) ||
              'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
          },
        ];

  const activeColor = colors[selectedColorIdx] || colors[0];
  const activeImage =
    activeColor.image ||
    product.image ||
    (product.images && product.images[0]) ||
    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80';

  const productLink = `/products/${product.slug || product.id}`;
  const comparePrice = product.compareAtPrice ?? product.compare_at_price;
  const isNewGarment = product.isNew ?? product.is_new;

  return (
    <div
      className={`group bg-white rounded-2xl border border-[#EADCEC] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:border-[#3E114D]/40 ${className}`}
    >
      {/* Product Image Container */}
      <div className="relative aspect-3/4 bg-[#F3EAF6] overflow-hidden">
        <Link to={productLink} className="block w-full h-full">
          <img
            src={activeImage}
            alt={product.name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.category && (
            <span className="bg-[#22062C]/90 backdrop-blur-sm text-[#EAC765] text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
              {typeof product.category === 'object' ? product.category.name : product.category}
            </span>
          )}
          {isNewGarment && (
            <span className="bg-[#3E114D] text-white text-[10px] font-medium px-2.5 py-0.5 rounded-full">
              New In
            </span>
          )}
        </div>

        {/* Floating Quick Action */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Link
            to={productLink}
            className="px-3 py-1.5 bg-white/95 backdrop-blur-sm text-[#3E114D] hover:text-[#22062C] hover:bg-white text-[11px] font-semibold rounded-lg shadow-sm border border-[#EADCEC] flex items-center gap-1 transition-all"
          >
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            Custom Fit
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Color Swatches */}
          {colors.length > 1 && (
            <div className="flex items-center gap-1.5 mb-2.5">
              {colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  title={c.name}
                  aria-label={`Select ${c.name} colour`}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    idx === selectedColorIdx
                      ? 'border-[#3E114D] ring-2 ring-[#3E114D]/30 scale-110'
                      : 'border-black/20 opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <span className="text-[10px] text-[#6B5B72] ml-1">
                {colors[selectedColorIdx]?.name}
              </span>
            </div>
          )}

          <Link to={productLink} className="block group-hover:text-[#3E114D] transition-colors">
            <h3 className="text-xs sm:text-sm font-semibold text-[#22062C] line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Pricing */}
        <div className="pt-3 mt-2 border-t border-[#EADCEC]/60 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-[#3E114D]">
              {formatNaira(product.price)}
            </span>
            {comparePrice && (
              <span className="text-xs text-[#6B5B72] line-through">
                {formatNaira(comparePrice)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-[#6B5B72] font-medium">Tall & Std Length</span>
        </div>
      </div>
    </div>
  );
}