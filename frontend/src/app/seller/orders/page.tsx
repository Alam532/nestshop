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
  _id: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  buyer: { name: string; email: string; phone: string };
  items: Array<{ name: string; image: string; quantity: number; price: number; product: { images: string[]; name: string } }>;
  shippingAddress: { fullName: string; address: string; city: string };
}

const statuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusColor: Record<string, string> = {
  pending: 'text-yellow-400 bg-yellow-400/10',
  confirmed: 'text-blue-400 bg-blue-400/10',
  processing: 'text-indigo-400 bg-indigo-400/10',
  shipped: 'text-purple-400 bg-purple-400/10',
  delivered: 'text-green-400 bg-green-400/10',
  cancelled: 'text-red-400 bg-red-400/10',
};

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

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3"><ShoppingBag size={28} className="text-purple-400" /> Customer Orders</h1>
            <p className="text-slate-400 mt-1">{orders.length} total orders</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition capitalize ${filter === s ? 'bg-purple-600 text-white' : 'glass text-slate-400 hover:text-white'}`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="shimmer h-28 rounded-2xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <ShoppingBag size={48} className="mx-auto mb-4 opacity-30" />
            <p>No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((order, i) => (
              <motion.div key={order._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Order info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <Link href={`/orders/${order._id}`} className="text-sm font-mono text-purple-400 hover:text-purple-300">
                        #{order._id.slice(-8).toUpperCase()}
                      </Link>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusColor[order.status] || 'text-slate-400 bg-slate-400/10'}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-white font-medium">{order.buyer?.name}</p>
                    <p className="text-xs text-slate-500">{order.buyer?.email} · {order.shippingAddress?.city}</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {order.items.slice(0, 2).map((item, idx) => (
                        <span key={idx} className="text-xs glass px-2 py-1 rounded-lg text-slate-400">
                          {item.name || item.product?.name} ×{item.quantity}
                        </span>
                      ))}
                      {order.items.length > 2 && <span className="text-xs text-slate-500">+{order.items.length - 2} more</span>}
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-purple-400 font-bold text-lg">Rs. {order.totalPrice.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>

                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <div className="relative">
                        <select disabled={updating === order._id}
                          onChange={e => updateStatus(order._id, e.target.value)}
                          defaultValue=""
                          className="appearance-none pl-3 pr-8 py-2 glass rounded-xl text-white text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer disabled:opacity-50">
                          <option value="" disabled className="bg-[#1a1a2e]">Update Status</option>
                          {statuses.filter(s => s !== order.status).map(s => (
                            <option key={s} value={s} className="bg-[#1a1a2e] capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
