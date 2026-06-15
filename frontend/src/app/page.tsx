'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ShoppingBag, Store, Shield, Zap, Star, TrendingUp, Package, Users, Sparkles, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';

const categories = [
  { name: 'Electronics', icon: '📱', color: 'from-blue-600/20 to-cyan-600/20', border: 'rgba(6,182,212,0.2)' },
  { name: 'Fashion', icon: '👗', color: 'from-pink-600/20 to-rose-600/20', border: 'rgba(236,72,153,0.2)' },
  { name: 'Home & Garden', icon: '🏠', color: 'from-green-600/20 to-emerald-600/20', border: 'rgba(16,185,129,0.2)' },
  { name: 'Sports', icon: '⚽', color: 'from-orange-600/20 to-amber-600/20', border: 'rgba(245,158,11,0.2)' },
  { name: 'Books', icon: '📚', color: 'from-indigo-600/20 to-violet-600/20', border: 'rgba(139,92,246,0.2)' },
  { name: 'Beauty', icon: '💄', color: 'from-purple-600/20 to-pink-600/20', border: 'rgba(168,85,247,0.2)' },
  { name: 'Toys', icon: '🧸', color: 'from-yellow-600/20 to-orange-600/20', border: 'rgba(251,191,36,0.2)' },
  { name: 'Automotive', icon: '🚗', color: 'from-slate-600/20 to-gray-600/20', border: 'rgba(100,116,139,0.2)' },
];

const stats = [
  { icon: Users, value: '50K+', label: 'Active Users', color: '#7c3aed' },
  { icon: Package, value: '200K+', label: 'Products', color: '#ec4899' },
  { icon: Store, value: '10K+', label: 'Sellers', color: '#06b6d4' },
  { icon: TrendingUp, value: '99%', label: 'Satisfaction', color: '#10b981' },
];

const features = [
  { icon: Shield, title: 'Secure Payments', desc: 'Bank-level encryption on every transaction', gradient: 'from-blue-500 to-cyan-500', glow: 'rgba(6,182,212,0.3)' },
  { icon: Zap, title: 'Fast Delivery', desc: 'Real-time order tracking & swift delivery', gradient: 'from-violet-500 to-purple-600', glow: 'rgba(124,58,237,0.3)' },
  { icon: Star, title: 'Top Rated', desc: 'Verified reviews from real buyers only', gradient: 'from-amber-400 to-orange-500', glow: 'rgba(245,158,11,0.3)' },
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

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?limit=8&sort=popular')
      .then(r => setFeatured(r.data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen overflow-hidden">
      <Navbar />

      {/* ===================== HERO ===================== */}
      <section className="relative pt-28 pb-20 px-4 min-h-[90vh] flex items-center">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="orb-float absolute w-[700px] h-[700px] rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
              top: '-200px',
              right: '-200px',
              filter: 'blur(40px)',
            }}
          />
          <div
            className="orb-float absolute w-[500px] h-[500px] rounded-full pointer-events-none delay-300"
            style={{
              background: 'radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)',
              bottom: '-100px',
              left: '-100px',
              filter: 'blur(40px)',
              animationDelay: '2s',
            }}
          />
          <div
            className="orb-float absolute w-[400px] h-[400px] rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
              top: '30%',
              left: '20%',
              filter: 'blur(60px)',
              animationDelay: '4s',
            }}
          />
          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto w-full">
          <div className="text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 mb-8"
            >
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-violet-300"
                style={{
                  background: 'rgba(124,58,237,0.12)',
                  border: '1px solid rgba(124,58,237,0.25)',
                }}
              >
                <Sparkles size={14} className="text-yellow-400" />
                Next-generation marketplace
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              </div>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-white mb-6 leading-[0.95] tracking-tight">
                Buy & Sell
                <br />
                <span
                  className="inline-block"
                  style={{
                    background: 'linear-gradient(135deg, #a78bfa 0%, #ec4899 40%, #f472b6 70%, #fb923c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    backgroundSize: '200% 100%',
                    animation: 'gradient-x 4s ease infinite',
                  }}
                >
                  Anything
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed font-light"
            >
              The most modern marketplace where buyers discover amazing products
              and sellers grow their business. Secure, fast, and beautiful.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/products"
                className="inline-flex items-center gap-2.5 px-8 py-4 text-white font-bold rounded-2xl text-base transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
                  boxShadow: '0 8px 32px rgba(124,58,237,0.4), 0 4px 16px rgba(236,72,153,0.2)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px) scale(1.02)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 16px 48px rgba(124,58,237,0.5), 0 8px 24px rgba(236,72,153,0.3)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = '';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.4), 0 4px 16px rgba(236,72,153,0.2)';
                }}
              >
                <ShoppingBag size={20} />
                Start Shopping
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/register?role=seller"
                className="inline-flex items-center gap-2.5 px-8 py-4 text-white font-bold rounded-2xl text-base transition-all duration-300"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(20px)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.10)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.4)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(124,58,237,0.2)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)';
                  (e.currentTarget as HTMLElement).style.transform = '';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                }}
              >
                <Store size={20} />
                Become a Seller
              </Link>
            </motion.div>
          </div>

          {/* Feature cards */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto"
          >
            {features.map((item, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-2xl p-5 text-center overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  animationDelay: `${i * 0.5}s`,
                }}
              >
                <div
                  className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                  style={{ background: `radial-gradient(circle at center, ${item.glow} 0%, transparent 70%)` }}
                />
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mx-auto mb-3 shadow-lg`}
                  style={{ boxShadow: `0 8px 24px ${item.glow}` }}
                >
                  <item.icon size={22} className="text-white" />
                </div>
                <p className="font-bold text-white text-sm">{item.title}</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===================== STATS ===================== */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.04 }}
                className="relative rounded-2xl p-6 text-center overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div
                  className="absolute inset-0 opacity-30 rounded-2xl"
                  style={{ background: `radial-gradient(circle at center, ${s.color}20 0%, transparent 70%)` }}
                />
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3 relative"
                  style={{ background: `${s.color}20`, border: `1px solid ${s.color}30` }}
                >
                  <s.icon size={18} style={{ color: s.color }} />
                </div>
                <p
                  className="text-3xl font-black mb-1 relative"
                  style={{
                    background: `linear-gradient(135deg, white, ${s.color})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {s.value}
                </p>
                <p className="text-sm text-slate-500 relative">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== CATEGORIES ===================== */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="section-label mx-auto mb-4">
              <Store size={12} /> Categories
            </div>
            <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Shop by Category</h2>
            <p className="text-slate-500">Discover products in every category imaginable</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                viewport={{ once: true }}
                whileHover={{ y: -4, scale: 1.03 }}
              >
                <Link
                  href={`/products?category=${encodeURIComponent(cat.name)}`}
                  className={`block rounded-2xl p-4 text-center transition-all duration-300 group bg-gradient-to-br ${cat.color}`}
                  style={{ border: `1px solid ${cat.border}` }}
                >
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-300 inline-block">
                    {cat.icon}
                  </div>
                  <p className="text-sm font-semibold text-white/80 group-hover:text-white transition-colors">
                    {cat.name}
                  </p>
                  <ChevronRight size={14} className="mx-auto mt-1.5 text-white/30 group-hover:text-white/60 transition-all group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== TRENDING PRODUCTS ===================== */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <div className="section-label mb-4">
                <TrendingUp size={12} /> Trending Now
              </div>
              <h2 className="text-4xl font-black text-white tracking-tight">Trending Products</h2>
              <p className="text-slate-500 mt-2">Most popular items right now</p>
            </div>
            <Link
              href="/products"
              className="hidden sm:flex items-center gap-2 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors group"
            >
              View all products
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="shimmer h-44 w-full" />
                  <div className="p-4 space-y-2.5">
                    <div className="shimmer h-3 rounded-full w-2/3" />
                    <div className="shimmer h-3 rounded-full w-1/2" />
                    <div className="shimmer h-4 rounded-full w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '24px',
              }}
            >
              <Package size={48} className="mx-auto mb-4 text-slate-700" />
              <p className="text-slate-500 text-lg font-medium">No products yet. Be the first seller!</p>
              <Link href="/register?role=seller" className="mt-4 inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 transition-colors font-semibold">
                Start selling <ArrowRight size={14} />
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((product, i) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  viewport={{ once: true }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-10 sm:hidden">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all products <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ===================== CTA BANNER ===================== */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl p-12 text-center overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(236,72,153,0.1) 50%, rgba(6,182,212,0.08) 100%)',
              border: '1px solid rgba(124,58,237,0.25)',
            }}
          >
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              <div
                className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-30"
                style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.4), transparent)', filter: 'blur(40px)' }}
              />
              <div
                className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full opacity-20"
                style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.4), transparent)', filter: 'blur(40px)' }}
              />
            </div>

            <div className="relative">
              <div className="section-label mx-auto mb-6">
                <Store size={12} /> For Sellers
              </div>
              <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 tracking-tight">
                Ready to Start Selling?
              </h2>
              <p className="text-slate-400 mb-10 text-lg max-w-xl mx-auto leading-relaxed">
                Join thousands of sellers and reach millions of buyers on ShopNest. Zero commission on your first month.
              </p>
              <Link
                href="/register?role=seller"
                className="inline-flex items-center gap-3 px-10 py-4 text-white font-bold rounded-2xl text-base transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
                  boxShadow: '0 8px 32px rgba(124,58,237,0.4)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px) scale(1.03)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 16px 48px rgba(124,58,237,0.5)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = '';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.4)';
                }}
              >
                <Store size={20} />
                Open Your Store Today
                <ArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="py-10 px-4 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center">
            <Store size={13} className="text-white" />
          </div>
          <span className="font-bold gradient-text">ShopNest</span>
        </div>
        <p className="text-slate-600 text-sm">© 2024 ShopNest. Built for modern commerce.</p>
      </footer>
    </div>
  );
}
