import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../lib/constants';
import { MOCK_PRODUCTS, Product } from '../data/mockProducts';
import supabase, { isSupabaseConfigured } from '../lib/supabase';
import { SlidersHorizontal } from 'lucide-react';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'All'
  );
  const [sortBy, setSortBy] = useState<string>('featured');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setProducts(MOCK_PRODUCTS);
      return;
    }

    async function loadProducts() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('in_stock', true);

        if (!error && data && data.length > 0) {
          const mapped: Product[] = data.map((item: any) => ({
            id: String(item.id),
            slug: item.slug || String(item.id),
            name: item.name,
            category: item.category,
            price: Number(item.price),
            compareAtPrice: item.compare_at_price ? Number(item.compare_at_price) : undefined,
            description: item.description || '',
            fabric: item.fabric || '',
            details: item.details || [],
            colors: item.colors || [],
            featured: item.featured ?? false,
            isNew: item.is_new ?? false,
            inStock: item.in_stock ?? true,
          }));
          setProducts(mapped);
        } else {
          setProducts(MOCK_PRODUCTS);
        }
      } catch {
        setProducts(MOCK_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.isNew || b.is_new ? 1 : 0) - (a.isNew || a.is_new ? 1 : 0));
    } else {
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return list;
  }, [products, selectedCategory, sortBy]);

  return (
    <div className="bg-[#FBF7FD] min-h-screen py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold mb-2">
            The Collection
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-serif text-[#22062C] font-normal">
                {selectedCategory === 'All' ? 'All Garments' : selectedCategory}
              </h1>
              <p className="text-sm text-[#6B5B72] mt-1">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'garment' : 'garments'} available • Engineered for tall & all
              </p>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <label htmlFor="sort" className="text-xs font-medium text-[#6B5B72] flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#3E114D]" />
                Sort:
              </label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-white border border-[#EADCEC] rounded-lg px-3 py-2 text-[#22062C] focus:outline-none focus:border-[#3E114D]"
              >
                <option value="featured">Featured First</option>
                <option value="newest">Newest Additions</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {CATEGORIES.map((cat: string) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#3E114D] text-white shadow-sm'
                    : 'bg-white text-[#6B5B72] border border-[#EADCEC] hover:border-[#3E114D] hover:text-[#3E114D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-xl border border-[#EADCEC] p-4 animate-pulse">
                <div className="aspect-3/4 bg-[#F3EAF6] rounded-lg mb-4" />
                <div className="h-4 bg-[#F3EAF6] rounded w-3/4 mb-2" />
                <div className="h-3 bg-[#F3EAF6] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#EADCEC] p-8 max-w-md mx-auto">
            <p className="font-serif text-lg text-[#22062C] mb-2">No garments found</p>
            <p className="text-xs text-[#6B5B72] mb-6">
              We couldn't find any garments under this category.
            </p>
            <button
              onClick={() => handleCategoryChange('All')}
              className="px-5 py-2.5 bg-[#3E114D] text-white rounded-lg text-xs font-semibold hover:bg-[#22062C]"
            >
              View All Garments
            </button>
          </div>
        )}

      </div>
    </div>
  );
}