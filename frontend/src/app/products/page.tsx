'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronDown, SlidersHorizontal, X, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';

const categories = ['All', 'Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Beauty', 'Toys', 'Automotive'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice: number;
  images: string[];
  ratings: number;
  numReviews: number;
  sold: number;
  seller: { name: string; storeName: string };
  stock: number;
}

const inputStyle = {
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.07)',
};

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12', sort });
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
      setCurrentPage(data.currentPage);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchProducts(1); }, [search, category, sort, minPrice, maxPrice]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-black text-white tracking-tight">All Products</h1>
          <p className="text-slate-500 mt-1 text-sm">{total} products available</p>
        </motion.div>

        <div className="flex gap-6">
          {/* Sidebar Filter */}
          <AnimatePresence>
            {filterOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                onClick={() => setFilterOpen(false)}
              />
            )}
          </AnimatePresence>

          <aside className={`${filterOpen ? 'fixed right-0 top-0 bottom-0 z-50 flex' : 'hidden'} lg:relative lg:flex lg:inset-auto lg:z-auto flex-col`}>
            <motion.div
              initial={filterOpen ? { x: 300 } : false}
              animate={filterOpen ? { x: 0 } : {}}
              className="w-72 lg:w-60 h-full lg:h-fit flex-shrink-0 rounded-none lg:rounded-2xl p-5 overflow-y-auto"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-white flex items-center gap-2 text-sm">
                  <Filter size={15} className="text-violet-400" /> Filters
                </h2>
                <button onClick={() => setFilterOpen(false)} className="lg:hidden text-slate-500 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="text-[11px] text-slate-500 uppercase tracking-widest mb-3 block font-semibold">Category</label>
                <div className="space-y-0.5">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setCategory(cat); setFilterOpen(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all duration-200 font-medium ${
                        category === cat
                          ? 'text-violet-300'
                          : 'text-slate-500 hover:text-white hover:bg-white/5'
                      }`}
                      style={category === cat ? {
                        background: 'rgba(124,58,237,0.15)',
                        border: '1px solid rgba(124,58,237,0.2)',
                      } : {}}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <label className="text-[11px] text-slate-500 uppercase tracking-widest mb-3 block font-semibold">Price Range (Rs.)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={e => setMinPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-white text-sm placeholder-slate-700 outline-none transition-all duration-250"
                    style={inputStyle}
                    onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-white text-sm placeholder-slate-700 outline-none transition-all duration-250"
                    style={inputStyle}
                    onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
                  />
                </div>
              </div>

              <button
                onClick={() => { setCategory('All'); setMinPrice(''); setMaxPrice(''); setSearch(''); }}
                className="w-full py-2.5 text-sm text-red-400 hover:text-red-300 rounded-xl transition-all duration-200 font-medium"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}
              >
                Clear All Filters
              </button>
            </motion.div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Search + Sort */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250"
                  style={inputStyle}
                  onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <select
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                    className="appearance-none pl-3 pr-8 py-2.5 rounded-xl text-white text-sm focus:outline-none bg-transparent cursor-pointer"
                    style={{ ...inputStyle, minWidth: '160px' }}
                  >
                    {sortOptions.map(o => (
                      <option key={o.value} value={o.value} style={{ background: '#0d0d1f' }}>{o.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                </div>
                <button
                  onClick={() => setFilterOpen(true)}
                  className="lg:hidden px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-sm"
                  style={inputStyle}
                >
                  <SlidersHorizontal size={15} />
                </button>
              </div>
            </div>

            {/* Active filters */}
            {(category !== 'All' || minPrice || maxPrice || search) && (
              <div className="flex flex-wrap gap-2 mb-5">
                {category !== 'All' && (
                  <span className="flex items-center gap-1.5 text-violet-300 text-xs font-medium px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}>
                    {category}
                    <button onClick={() => setCategory('All')} className="hover:text-white transition-colors ml-0.5"><X size={10} /></button>
                  </span>
                )}
                {search && (
                  <span className="flex items-center gap-1.5 text-violet-300 text-xs font-medium px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}>
                    &ldquo;{search}&rdquo;
                    <button onClick={() => setSearch('')} className="hover:text-white transition-colors ml-0.5"><X size={10} /></button>
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="shimmer" style={{ aspectRatio: '4/3' }} />
                    <div className="p-4 space-y-2.5">
                      <div className="shimmer h-3 rounded-full w-2/3" />
                      <div className="shimmer h-3 rounded-full w-1/2" />
                      <div className="shimmer h-4 rounded-full w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <Package size={48} className="mx-auto mb-4 text-slate-700" />
                <p className="text-lg font-semibold text-slate-400">No products found</p>
                <p className="text-sm text-slate-600 mt-1">Try adjusting your filters or search terms</p>
              </motion.div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {products.map((product, i) => (
                      <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    {[...Array(pages)].map((_, i) => (
                      <motion.button
                        key={i}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => fetchProducts(i + 1)}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all duration-200 ${
                          currentPage === i + 1 ? 'text-white shadow-lg' : 'text-slate-500 hover:text-white'
                        }`}
                        style={currentPage === i + 1 ? {
                          background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
                          boxShadow: '0 4px 16px rgba(124,58,237,0.4)',
                        } : {
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.07)',
                        }}
                      >
                        {i + 1}
                      </motion.button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return <Suspense><ProductsContent /></Suspense>;
}
