'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock, XCircle, Star, MessageCircle, ChevronLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface TrackingStep {
  status: string;
  message: string;
  timestamp: string;
}

interface Order {
  _id: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  shippingAddress: { fullName: string; phone: string; address: string; city: string; postalCode: string };
  paymentMethod: string;
  trackingHistory: TrackingStep[];
  items: Array<{ product: { _id: string; name: string; images: string[]; price: number }; quantity: number; price: number; seller: { _id: string; name: string; storeName: string } }>;
  buyer: { name: string; email: string };
}

const trackingSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const stepIcons: Record<string, React.ElementType> = { pending: Clock, confirmed: CheckCircle, processing: Package, shipped: Truck, delivered: CheckCircle };

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState<{ productId: string; rating: number; comment: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get(`/orders/${id}`).then(r => setOrder(r.data)).catch(() => toast.error('Order not found')).finally(() => setLoading(false));
  }, [id, user, router]);

  const submitReview = async () => {
    if (!reviewForm || !order) return;
    setSubmitting(true);
    try {
      await api.post('/reviews', { productId: reviewForm.productId, orderId: order._id, rating: reviewForm.rating, comment: reviewForm.comment });
      toast.success('Review submitted!');
      setReviewForm(null);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStepIdx = order ? trackingSteps.indexOf(order.status) : 0;

  if (loading) return (
    <div className="min-h-screen"><Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-24 space-y-4">
        {[...Array(3)].map((_, i) => <div key={i} className="shimmer h-32 rounded-2xl" />)}
      </div>
    </div>
  );

  if (!order) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        <button onClick={() => router.back()} className="flex items-center gap-1 text-slate-400 hover:text-white mb-6 transition text-sm">
          <ChevronLeft size={16} /> Back to Orders
        </button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Order Details</h1>
            <p className="text-slate-400 text-sm mt-1">#{order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${order.status === 'delivered' ? 'bg-green-500/20 text-green-400' : order.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-purple-500/20 text-purple-400'}`}>
            {order.status}
          </div>
        </div>

        {/* Tracking */}
        {order.status !== 'cancelled' && (
          <div className="glass rounded-2xl p-6 mb-6">
            <h2 className="font-bold text-white mb-6">Order Tracking</h2>
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-white/10" />
              <div className="space-y-1">
                {trackingSteps.map((step, i) => {
                  const Icon = stepIcons[step];
                  const done = i <= currentStepIdx;
                  const active = i === currentStepIdx;
                  return (
                    <div key={step} className="flex items-center gap-4 relative pb-5 last:pb-0">
                      <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${done ? (active ? 'bg-purple-600 shadow-lg shadow-purple-500/40' : 'bg-purple-600/50') : 'bg-white/5'}`}>
                        <Icon size={16} className={done ? 'text-white' : 'text-slate-600'} />
                      </div>
                      <div>
                        <p className={`text-sm font-medium capitalize ${done ? 'text-white' : 'text-slate-600'}`}>{step}</p>
                        {order.trackingHistory.find(h => h.status === step) && (
                          <p className="text-xs text-slate-500">{new Date(order.trackingHistory.find(h => h.status === step)!.timestamp).toLocaleString()}</p>
                        )}
                      </div>
                      {active && <div className="ml-auto text-xs text-purple-400 glass px-2 py-1 rounded-full">Current</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          {/* Shipping */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-3">Shipping Address</h3>
            <p className="text-sm text-slate-300">{order.shippingAddress.fullName}</p>
            <p className="text-sm text-slate-400">{order.shippingAddress.phone}</p>
            <p className="text-sm text-slate-400">{order.shippingAddress.address}</p>
            <p className="text-sm text-slate-400">{order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
          </div>
          {/* Payment */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-3">Payment</h3>
            <p className="text-sm text-slate-300">{order.paymentMethod}</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Items</span>
                <span className="text-white">Rs. {order.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Shipping</span>
                <span className="text-green-400">Free</span>
              </div>
              <div className="flex justify-between font-bold mt-2 pt-2 border-t border-white/10">
                <span className="text-white">Total</span>
                <span className="text-purple-400">Rs. {order.totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-bold text-white mb-5">Items Ordered</h2>
          <div className="space-y-4">
            {order.items.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 items-center pb-4 border-b border-white/5 last:border-0 last:pb-0">
                <img
                  src={item.product.images?.[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=6c63ff&color=fff`}
                  alt={item.product.name}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{item.product.name}</p>
                  <p className="text-xs text-slate-500">Sold by: {item.seller?.storeName || item.seller?.name}</p>
                  <p className="text-xs text-slate-400 mt-1">× {item.quantity} · Rs. {item.price.toLocaleString()} each</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-white font-semibold">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                  {order.status === 'delivered' && user?.role === 'buyer' && (
                    <button onClick={() => setReviewForm({ productId: item.product._id, rating: 5, comment: '' })}
                      className="flex items-center gap-1 text-xs text-yellow-400 hover:text-yellow-300 mt-2 transition">
                      <Star size={11} /> Review
                    </button>
                  )}
                  {user?.role === 'buyer' && item.seller && (
                    <button onClick={async () => {
                      const { data } = await api.post('/chat/start', { otherUserId: item.seller._id });
                      router.push(`/chat?id=${data._id}`);
                    }} className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 mt-1 transition">
                      <MessageCircle size={11} /> Chat seller
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Review modal */}
        {reviewForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-dark rounded-2xl p-6 w-full max-w-md">
              <h3 className="font-bold text-white text-lg mb-5">Write a Review</h3>
              <div className="flex gap-1 mb-4">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setReviewForm(p => p ? { ...p, rating: s } : p)}>
                    <Star size={28} className={s <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                  </button>
                ))}
              </div>
              <textarea value={reviewForm.comment} onChange={e => setReviewForm(p => p ? { ...p, comment: e.target.value } : p)}
                placeholder="Share your experience with this product..." rows={4}
                className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none mb-4" />
              <div className="flex gap-3">
                <button onClick={() => setReviewForm(null)} className="flex-1 py-2.5 glass text-slate-300 rounded-xl text-sm hover:bg-white/10 transition">Cancel</button>
                <button onClick={submitReview} disabled={submitting || !reviewForm.comment.trim()}
                  className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl text-sm hover:opacity-90 disabled:opacity-60 transition">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
