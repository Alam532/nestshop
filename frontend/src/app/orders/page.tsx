'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface OrderItem {
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  createdAt: string;
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  pending: { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  confirmed: { icon: CheckCircle, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  processing: { icon: Package, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  shipped: { icon: Truck, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  delivered: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10' },
  cancelled: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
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
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <Package size={28} className="text-purple-400" /> My Orders
        </h1>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <Package size={48} className="mx-auto mb-4 text-slate-600" />
            <p className="text-slate-400 text-lg mb-2">No orders yet</p>
            <Link href="/products" className="text-purple-400 hover:text-purple-300 transition">Start shopping →</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => {
              const cfg = statusConfig[order.status] || statusConfig.pending;
              const Icon = cfg.icon;
              return (
                <motion.div key={order._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link href={`/orders/${order._id}`} className="block glass rounded-2xl p-5 hover:bg-white/5 transition group">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Order #{order._id.slice(-8).toUpperCase()}</p>
                        <p className="text-xs text-slate-600">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${cfg.bg}`}>
                          <Icon size={13} className={cfg.color} />
                          <span className={`text-xs font-medium capitalize ${cfg.color}`}>{order.status}</span>
                        </div>
                        <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition" />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <img key={idx}
                            src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=6c63ff&color=fff`}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border-2 border-[#0a0a0f]" />
                        ))}
                        {order.items.length > 3 && (
                          <div className="w-10 h-10 rounded-lg glass flex items-center justify-center text-xs text-slate-400 border-2 border-[#0a0a0f]">
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{order.items.map(i => i.name).join(', ')}</p>
                        <p className="text-xs text-slate-500">{order.items.reduce((a, i) => a + i.quantity, 0)} items</p>
                      </div>
                      <p className="text-purple-400 font-bold flex-shrink-0">Rs. {order.totalPrice.toLocaleString()}</p>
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
