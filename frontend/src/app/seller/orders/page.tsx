'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface Order {
  _id: string; status: string; totalPrice: number; createdAt: string;
  buyer: { name: string; email: string; phone: string };
  items: Array<{ name: string; image: string; quantity: number; price: number; product: { images: string[]; name: string } }>;
  shippingAddress: { fullName: string; address: string; city: string };
}

const statuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusStyle: Record<string, { color: string; bg: string; border: string }> = {
  pending:    { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',    border: 'rgba(251,191,36,0.2)' },
  confirmed:  { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',    border: 'rgba(96,165,250,0.2)' },
  processing: { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)',   border: 'rgba(167,139,250,0.2)' },
  shipped:    { color: '#c4b5fd', bg: 'rgba(196,181,253,0.1)',   border: 'rgba(196,181,253,0.2)' },
  delivered:  { color: '#34d399', bg: 'rgba(52,211,153,0.1)',    border: 'rgba(52,211,153,0.2)' },
  cancelled:  { color: '#f87171', bg: 'rgba(248,113,113,0.1)',   border: 'rgba(248,113,113,0.2)' },
};

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

export default function SellerOrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller') { router.push('/'); return; }
    api.get('/orders/seller/orders').then(r => setOrders(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [user, router]);

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: data.status } : o));
      toast.success(`Order marked as ${status}`);
    } catch { toast.error('Failed to update status'); } finally { setUpdating(null); }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const filterTabs = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <ShoppingBag size={28} className="text-violet-400" /> Customer Orders
          </h1>
          <p className="text-slate-500 mt-1 text-sm">{orders.length} total orders</p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {filterTabs.map(s => {
            const style = statusStyle[s];
            const isActive = filter === s;
            return (
              <button key={s} onClick={() => setFilter(s)}
                className="flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 capitalize"
                style={isActive ? {
                  background: s === 'all' ? 'linear-gradient(135deg, #7c3aed, #ec4899)' : style?.bg,
                  color: s === 'all' ? 'white' : style?.color,
                  border: s === 'all' ? 'none' : `1px solid ${style?.border}`,
                  boxShadow: s === 'all' ? '0 4px 12px rgba(124,58,237,0.35)' : 'none',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: '#64748b',
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = 'white'; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.color = '#64748b'; }}
              >
                {s}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-28 rounded-2xl" />)}</div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-24 rounded-2xl" style={cardStyle}>
            <ShoppingBag size={48} className="mx-auto mb-4 text-slate-700" />
            <p className="text-slate-400 font-bold text-lg">No orders found</p>
            <p className="text-slate-600 text-sm mt-1">Orders will appear here when customers place them</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order, i) => {
              const style = statusStyle[order.status] || statusStyle.pending;
              return (
                <motion.div key={order._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="rounded-2xl p-5 transition-all duration-300"
                  style={cardStyle}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.2)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)'; }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-2">
                        <Link href={`/orders/${order._id}`}
                          className="text-sm font-mono font-bold text-violet-400 hover:text-violet-300 transition-colors">
                          #{order._id.slice(-8).toUpperCase()}
                        </Link>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize"
                          style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-white font-semibold">{order.buyer?.name}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{order.buyer?.email} · {order.shippingAddress?.city}</p>
                      <div className="flex gap-2 mt-2.5 flex-wrap">
                        {order.items.slice(0, 2).map((item, idx) => (
                          <span key={idx} className="text-xs font-medium px-2.5 py-1 rounded-lg"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                            {item.name || item.product?.name} ×{item.quantity}
                          </span>
                        ))}
                        {order.items.length > 2 && <span className="text-xs text-slate-600 font-medium">+{order.items.length - 2} more</span>}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-violet-400 font-black text-lg">Rs. {order.totalPrice.toLocaleString()}</p>
                        <p className="text-xs text-slate-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>

                      {order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <div className="relative">
                          <select
                            disabled={updating === order._id}
                            onChange={e => updateStatus(order._id, e.target.value)}
                            defaultValue=""
                            className="appearance-none pl-3 pr-8 py-2 rounded-xl text-white text-xs bg-transparent outline-none cursor-pointer disabled:opacity-50 font-semibold"
                            style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#c4b5fd', minWidth: '140px' }}
                          >
                            <option value="" disabled style={{ background: '#0a0a18' }}>Update Status</option>
                            {statuses.filter(s => s !== order.status).map(s => (
                              <option key={s} value={s} style={{ background: '#0a0a18' }} className="capitalize">
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-violet-400 pointer-events-none" />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
