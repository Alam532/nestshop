'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TrendingUp, Package, ShoppingBag, Star, Store, Plus, ArrowRight, Zap } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface Stats { totalProducts: number; totalOrders: number; totalRevenue: number; avgRating: number; }
interface Order { _id: string; status: string; totalPrice: number; createdAt: string; buyer: { name: string }; items: Array<{ quantity: number }>; }
interface Product { _id: string; name: string; price: number; stock: number; sold: number; images: string[]; ratings: number; }

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

const statusColor: Record<string, string> = {
  pending: '#fbbf24', confirmed: '#60a5fa', processing: '#a78bfa',
  shipped: '#c4b5fd', delivered: '#34d399', cancelled: '#f87171',
};

export default function SellerDashboardPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({ totalProducts: 0, totalOrders: 0, totalRevenue: 0, avgRating: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller') { router.push('/'); return; }
    Promise.all([
      api.get('/products/seller/my-products'),
      api.get('/orders/seller/orders'),
    ]).then(([p, o]) => {
      const prods: Product[] = p.data;
      const ords: Order[] = o.data;
      setProducts(prods.slice(0, 5));
      setRecentOrders(ords.slice(0, 5));
      const revenue = ords.filter(o => o.status !== 'cancelled').reduce((a, o) => a + o.totalPrice, 0);
      const avgRating = prods.length > 0 ? prods.reduce((a, p) => a + p.ratings, 0) / prods.length : 0;
      setStats({ totalProducts: prods.length, totalOrders: ords.length, totalRevenue: revenue, avgRating });
    }).finally(() => setLoading(false));
  }, [user, router]);

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, gradient: 'from-violet-600 to-indigo-600', glow: 'rgba(124,58,237,0.3)', suffix: '' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, gradient: 'from-pink-500 to-rose-500', glow: 'rgba(236,72,153,0.3)', suffix: '' },
    { label: 'Revenue', value: `Rs. ${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, gradient: 'from-emerald-500 to-green-600', glow: 'rgba(16,185,129,0.3)', suffix: '' },
    { label: 'Avg Rating', value: stats.avgRating.toFixed(1), icon: Star, gradient: 'from-amber-400 to-orange-500', glow: 'rgba(245,158,11,0.3)', suffix: '/5' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Store size={26} className="text-violet-400" />
              <h1 className="text-3xl font-black text-white tracking-tight">Seller Dashboard</h1>
            </div>
            <p className="text-slate-500 text-sm">Welcome back, <span className="text-white font-semibold">{user?.storeName || user?.name}</span></p>
          </div>
          <Link
            href="/seller/products?add=true"
            className="flex items-center gap-2 px-5 py-2.5 text-white font-bold rounded-xl text-sm transition-all duration-300"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(124,58,237,0.35)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
          >
            <Plus size={16} /> Add Product
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl p-5 relative overflow-hidden"
              style={cardStyle}
            >
              <div className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity"
                style={{ background: `radial-gradient(circle at 20% 20%, ${card.glow} 0%, transparent 70%)` }} />
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-4 shadow-lg`}
                style={{ boxShadow: `0 6px 20px ${card.glow}` }}>
                <card.icon size={22} className="text-white" />
              </div>
              {loading ? (
                <div className="shimmer h-7 w-2/3 rounded-lg mb-1" />
              ) : (
                <p className="text-2xl font-black text-white mb-0.5">{card.value}{card.suffix}</p>
              )}
              <p className="text-sm text-slate-500">{card.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Recent Orders */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="rounded-2xl p-6" style={cardStyle}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-white text-sm uppercase tracking-wider">Recent Orders</h2>
              <Link href="/seller/orders" className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors font-semibold group">
                View all <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-12 rounded-xl" />)}</div>
            ) : recentOrders.length === 0 ? (
              <div className="text-center py-10">
                <Zap size={28} className="mx-auto mb-3 text-slate-700" />
                <p className="text-slate-600 text-sm">No orders yet. Share your store!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentOrders.map(order => (
                  <Link key={order._id} href={`/orders/${order._id}`}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group"
                    style={{ background: 'rgba(255,255,255,0.02)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'; }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{order.buyer?.name}</p>
                      <p className="text-xs text-slate-600 font-mono">#{order._id.slice(-6).toUpperCase()}</p>
                    </div>
                    <span className="text-xs font-bold capitalize" style={{ color: statusColor[order.status] || '#64748b' }}>
                      {order.status}
                    </span>
                    <span className="text-sm font-black text-white">Rs. {order.totalPrice.toLocaleString()}</span>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>

          {/* Products */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="rounded-2xl p-6" style={cardStyle}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-white text-sm uppercase tracking-wider">My Products</h2>
              <Link href="/seller/products" className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors font-semibold group">
                Manage <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-14 rounded-xl" />)}</div>
            ) : products.length === 0 ? (
              <div className="text-center py-10">
                <Package size={28} className="mx-auto mb-3 text-slate-700" />
                <p className="text-slate-600 text-sm mb-3">No products yet</p>
                <Link href="/seller/products?add=true" className="text-violet-400 hover:text-violet-300 text-sm font-semibold transition-colors">
                  Add your first product →
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {products.map(product => (
                  <div key={product._id} className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200"
                    style={{ background: 'rgba(255,255,255,0.02)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'; }}
                  >
                    <img
                      src={product.images[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=7c3aed&color=fff`}
                      alt={product.name}
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{product.name}</p>
                      <p className="text-xs text-slate-600">Stock: {product.stock} · Sold: {product.sold}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-black text-white">Rs. {product.price.toLocaleString()}</p>
                      <p className={`text-xs font-semibold ${product.stock === 0 ? 'text-red-400' : product.stock < 5 ? 'text-amber-400' : 'text-green-400'}`}>
                        {product.stock === 0 ? 'Out of stock' : product.stock < 5 ? 'Low stock' : 'In stock'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
