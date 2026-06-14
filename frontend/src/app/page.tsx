'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Store, Shield, Zap, Star, TrendingUp, Package, Users } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';

const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Beauty', 'Toys', 'Automotive'];

const stats = [
  { icon: Users, value: '50K+', label: 'Active Users' },
  { icon: Package, value: '200K+', label: 'Products' },
  { icon: Store, value: '10K+', label: 'Sellers' },
  { icon: TrendingUp, value: '99%', label: 'Satisfaction' },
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
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-40 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-purple-300 mb-6">
              <Zap size={14} className="text-yellow-400" />
              Next-gen marketplace experience
            </div>
            <h1 className="text-5xl sm:text-7xl font-bold text-white mb-6 leading-tight">
              Buy & Sell{' '}
              <span className="gradient-text">Anything</span>
              <br />You Want
            </h1>
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              The most modern marketplace where buyers discover amazing products and sellers grow their business. Secure, fast, and beautiful.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-2xl hover:opacity-90 transition-all hover:scale-105 shadow-lg shadow-purple-500/25">
                <ShoppingBag size={20} /> Start Shopping <ArrowRight size={16} />
              </Link>
              <Link href="/register?role=seller" className="inline-flex items-center gap-2 px-8 py-4 glass text-white font-semibold rounded-2xl hover:bg-white/10 transition-all hover:scale-105">
                <Store size={20} /> Become a Seller
              </Link>
            </div>
          </motion.div>

          {/* Floating cards */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: Shield, title: 'Secure Payments', desc: 'Bank-level security', color: 'from-purple-500 to-indigo-500' },
              { icon: Zap, title: 'Fast Delivery', desc: 'Real-time tracking', color: 'from-pink-500 to-rose-500' },
              { icon: Star, title: 'Top Rated', desc: 'Verified reviews', color: 'from-amber-500 to-orange-500' },
            ].map((item, i) => (
              <motion.div key={i} whileHover={{ y: -4 }} className="glass rounded-2xl p-5 text-center">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-3`}>
                  <item.icon size={22} className="text-white" />
                </div>
                <p className="font-semibold text-white">{item.title}</p>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="glass rounded-2xl p-6 text-center">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-3">
                <s.icon size={18} className="text-purple-400" />
              </div>
              <p className="text-3xl font-bold gradient-text">{s.value}</p>
              <p className="text-sm text-slate-400 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">Shop by Category</h2>
            <p className="text-slate-400">Discover products in every category</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={cat} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                <Link href={`/products?category=${encodeURIComponent(cat)}`}
                  className="block glass rounded-2xl p-5 text-center hover:bg-white/10 transition-all hover:-translate-y-1 group">
                  <div className="text-2xl mb-2">{['📱', '👗', '🏠', '⚽', '📚', '💄', '🧸', '🚗'][i]}</div>
                  <p className="text-sm font-medium text-slate-300 group-hover:text-white transition">{cat}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">Trending Products</h2>
              <p className="text-slate-400">Most popular items right now</p>
            </div>
            <Link href="/products" className="flex items-center gap-1 text-purple-400 hover:text-purple-300 transition text-sm font-medium">
              View all <ArrowRight size={14} />
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass rounded-2xl overflow-hidden">
                  <div className="shimmer h-48 w-full" />
                  <div className="p-4 space-y-2">
                    <div className="shimmer h-4 rounded w-3/4" />
                    <div className="shimmer h-4 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <Package size={48} className="mx-auto mb-4 opacity-30" />
              <p>No products yet. Be the first seller!</p>
              <Link href="/register?role=seller" className="mt-4 inline-block text-purple-400 hover:underline">Start selling →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map((product, i) => (
                <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="gradient-border p-12 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Start Selling?</h2>
            <p className="text-slate-400 mb-8 text-lg">Join thousands of sellers and reach millions of buyers on ShopNest.</p>
            <Link href="/register?role=seller"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-2xl hover:opacity-90 transition hover:scale-105">
              <Store size={20} /> Open Your Store Today <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-4 text-center text-slate-600 text-sm">
        <p>© 2024 ShopNest. Built with ❤️ for modern commerce.</p>
      </footer>
    </div>
  );
}
