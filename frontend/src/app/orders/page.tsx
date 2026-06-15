'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Clock, CheckCircle, Truck, XCircle, ShoppingBag } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface OrderItem { name: string; image: string; price: number; quantity: number; }
interface Order { _id: string; items: OrderItem[]; totalPrice: number; status: string; createdAt: string; }

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; glow: string }> = {
  pending:    { icon: Clock,         color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',    glow: 'rgba(251,191,36,0.15)' },
  confirmed:  { icon: CheckCircle,   color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',    glow: 'rgba(96,165,250,0.15)' },
  processing: { icon: Package,       color: '#a78bfa', bg: 'rgba(167,139,250,0.1)',   glow: 'rgba(167,139,250,0.15)' },
  shipped:    { icon: Truck,         color: '#c4b5fd', bg: 'rgba(196,181,253,0.1)',   glow: 'rgba(196,181,253,0.15)' },
  delivered:  { icon: CheckCircle,   color: '#34d399', bg: 'rgba(52,211,153,0.1)',    glow: 'rgba(52,211,153,0.15)' },
  cancelled:  { icon: XCircle,       color: '#f87171', bg: 'rgba(248,113,113,0.1)',   glow: 'rgba(248,113,113,0.15)' },
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get('/orders/my-orders').then(r => setOrders(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [user, router]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Package size={28} className="text-violet-400" /> My Orders
          </h1>
          {orders.length > 0 && <p className="text-slate-500 mt-1 text-sm">{orders.length} orders found</p>}
        </motion.div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="text-center py-28 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <ShoppingBag size={48} className="mx-auto mb-4 text-slate-700" />
            <p className="text-slate-400 text-lg font-bold mb-1">No orders yet</p>
            <p className="text-slate-600 text-sm mb-6">Start shopping to see your orders here</p>
            <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors">
              Browse Products →
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {orders.map((order, i) => {
              const cfg = statusConfig[order.status] || statusConfig.pending;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={`/orders/${order._id}`}
                    className="block rounded-2xl p-5 transition-all duration-300 group"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.2)';
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-slate-600 font-mono mb-0.5">#{order._id.slice(-8).toUpperCase()}</p>
                        <p className="text-xs text-slate-600">
                          {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold capitalize"
                          style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}30` }}
                        >
                          <Icon size={12} />
                          {order.status}
                        </div>
                        <ChevronRight size={16} className="text-slate-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <img key={idx}
                            src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=7c3aed&color=fff`}
                            alt={item.name}
                            className="w-10 h-10 rounded-xl object-cover"
                            style={{ border: '2px solid #030309' }}
                          />
                        ))}
                        {order.items.length > 3 && (
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs text-slate-400 font-bold"
                            style={{ background: 'rgba(255,255,255,0.08)', border: '2px solid #030309' }}>
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium truncate">
                          {order.items.map(i => i.name).join(', ')}
                        </p>
                        <p className="text-xs text-slate-600">{order.items.reduce((a, i) => a + i.quantity, 0)} items</p>
                      </div>
                      <p className="text-violet-400 font-black flex-shrink-0">Rs. {order.totalPrice.toLocaleString()}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
