'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TrendingUp, Package, ShoppingBag, Star, Store, Plus, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface Stats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  avgRating: number;
}

interface Order {
  _id: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  buyer: { name: string };
  items: Array<{ quantity: number }>;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  sold: number;
  images: string[];
  ratings: number;
}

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
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'from-purple-600 to-indigo-600', suffix: '' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'from-pink-500 to-rose-500', suffix: '' },
    { label: 'Revenue', value: `Rs. ${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'from-green-500 to-emerald-500', suffix: '' },
    { label: 'Avg Rating', value: stats.avgRating.toFixed(1), icon: Star, color: 'from-amber-500 to-orange-500', suffix: '/5' },
  ];

  const statusColor: Record<string, string> = {
    pending: 'text-yellow-400', confirmed: 'text-blue-400', processing: 'text-indigo-400',
    shipped: 'text-purple-400', delivered: 'text-green-400', cancelled: 'text-red-400',
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Store size={28} className="text-purple-400" /> Seller Dashboard
            </h1>
            <p className="text-slate-400 mt-1">Welcome back, {user?.storeName || user?.name}</p>
          </div>
          <Link href="/seller/products?add=true"
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition text-sm">
            <Plus size={16} /> Add Product
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-5">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4`}>
                <card.icon size={22} className="text-white" />
              </div>
              {loading ? (
                <div className="shimmer h-7 w-2/3 rounded mb-1" />
              ) : (
                <p className="text-2xl font-bold text-white">{card.value}{card.suffix}</p>
              )}
              <p className="text-sm text-slate-400">{card.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-white">Recent Orders</h2>
              <Link href="/seller/orders" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-12 rounded-xl" />)}</div>
            ) : recentOrders.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map(order => (
                  <Link key={order._id} href={`/orders/${order._id}`}
                    className="flex items-center gap-3 p-3 glass rounded-xl hover:bg-white/5 transition">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{order.buyer?.name}</p>
                      <p className="text-xs text-slate-500">#{order._id.slice(-6).toUpperCase()}</p>
                    </div>
                    <span className={`text-xs font-medium capitalize ${statusColor[order.status] || 'text-slate-400'}`}>{order.status}</span>
                    <span className="text-sm font-semibold text-white">Rs. {order.totalPrice.toLocaleString()}</span>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>

          {/* Top Products */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-white">My Products</h2>
              <Link href="/seller/products" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                Manage <ArrowRight size={12} />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-12 rounded-xl" />)}</div>
            ) : products.length === 0 ? (
              <div className="text-center py-8">
                <Package size={32} className="mx-auto mb-3 text-slate-600" />
                <p className="text-slate-500 text-sm mb-3">No products yet</p>
                <Link href="/seller/products?add=true" className="text-purple-400 hover:text-purple-300 text-sm">Add your first product →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {products.map(product => (
                  <div key={product._id} className="flex items-center gap-3 p-3 glass rounded-xl">
                    <img
                      src={product.images[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6c63ff&color=fff`}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{product.name}</p>
                      <p className="text-xs text-slate-500">Stock: {product.stock} · Sold: {product.sold}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-white">Rs. {product.price.toLocaleString()}</p>
                      <p className={`text-xs ${product.stock === 0 ? 'text-red-400' : product.stock < 5 ? 'text-yellow-400' : 'text-green-400'}`}>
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
