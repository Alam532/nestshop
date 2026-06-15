'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock, XCircle, Star, MessageCircle, ChevronLeft, MapPin, CreditCard } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface TrackingStep { status: string; message: string; timestamp: string; }
interface Order {
  _id: string; status: string; totalPrice: number; createdAt: string;
  shippingAddress: { fullName: string; phone: string; address: string; city: string; postalCode: string };
  paymentMethod: string; trackingHistory: TrackingStep[];
  items: Array<{ product: { _id: string; name: string; images: string[]; price: number }; quantity: number; price: number; seller: { _id: string; name: string; storeName: string } }>;
  buyer: { name: string; email: string };
}

const trackingSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const stepIcons: Record<string, React.ElementType> = { pending: Clock, confirmed: CheckCircle, processing: Package, shipped: Truck, delivered: CheckCircle };
const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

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
    } finally { setSubmitting(false); }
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
        <motion.button initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-slate-500 hover:text-white mb-8 transition-colors text-sm font-medium group">
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back to Orders
        </motion.button>

        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Order Details</h1>
            <p className="text-slate-500 text-sm mt-1">#{order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className={`px-4 py-2 rounded-xl text-sm font-bold capitalize ${
            order.status === 'delivered' ? 'text-green-400' : order.status === 'cancelled' ? 'text-red-400' : 'text-violet-400'
          }`} style={{
            background: order.status === 'delivered' ? 'rgba(52,211,153,0.1)' : order.status === 'cancelled' ? 'rgba(248,113,113,0.1)' : 'rgba(167,139,250,0.1)',
            border: `1px solid ${order.status === 'delivered' ? 'rgba(52,211,153,0.2)' : order.status === 'cancelled' ? 'rgba(248,113,113,0.2)' : 'rgba(167,139,250,0.2)'}`,
          }}>
            {order.status}
          </div>
        </div>

        {/* Tracking */}
        {order.status !== 'cancelled' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl p-6 mb-6" style={cardStyle}>
            <h2 className="font-black text-white mb-6 text-sm uppercase tracking-wider">Order Tracking</h2>
            <div className="relative">
              {/* Progress line */}
              <div className="absolute left-5 top-5 w-0.5" style={{ bottom: '20px', background: 'rgba(255,255,255,0.07)' }} />
              <div
                className="absolute left-5 top-5 w-0.5 transition-all duration-700"
                style={{
                  height: currentStepIdx > 0 ? `${(currentStepIdx / (trackingSteps.length - 1)) * 100}%` : '0%',
                  background: 'linear-gradient(180deg, #7c3aed, #ec4899)',
                }}
              />

              <div className="space-y-2">
                {trackingSteps.map((step, i) => {
                  const Icon = stepIcons[step];
                  const done = i <= currentStepIdx;
                  const active = i === currentStepIdx;
                  return (
                    <div key={step} className="flex items-center gap-4 relative pb-5 last:pb-0">
                      <motion.div
                        initial={false}
                        animate={done ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ duration: 0.3 }}
                        className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500"
                        style={{
                          background: done ? (active ? 'linear-gradient(135deg, #7c3aed, #ec4899)' : 'rgba(124,58,237,0.4)') : 'rgba(255,255,255,0.05)',
                          boxShadow: active ? '0 0 20px rgba(124,58,237,0.5)' : 'none',
                          border: done ? 'none' : '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        <Icon size={16} className={done ? 'text-white' : 'text-slate-700'} />
                      </motion.div>
                      <div className="flex-1">
                        <p className={`text-sm font-semibold capitalize ${done ? 'text-white' : 'text-slate-600'}`}>{step}</p>
                        {order.trackingHistory.find(h => h.status === step) && (
                          <p className="text-xs text-slate-600 mt-0.5">
                            {new Date(order.trackingHistory.find(h => h.status === step)!.timestamp).toLocaleString()}
                          </p>
                        )}
                      </div>
                      {active && (
                        <div className="text-xs font-semibold text-violet-400 px-2.5 py-1 rounded-full"
                          style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}>
                          Current
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Info Cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl p-5" style={cardStyle}>
            <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-sm"><MapPin size={14} className="text-violet-400" /> Shipping Address</h3>
            <p className="text-sm text-slate-200 font-medium">{order.shippingAddress.fullName}</p>
            <p className="text-sm text-slate-500 mt-0.5">{order.shippingAddress.phone}</p>
            <p className="text-sm text-slate-500">{order.shippingAddress.address}</p>
            <p className="text-sm text-slate-500">{order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
          </div>
          <div className="rounded-2xl p-5" style={cardStyle}>
            <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-sm"><CreditCard size={14} className="text-violet-400" /> Payment</h3>
            <p className="text-sm text-slate-200 font-medium">{order.paymentMethod}</p>
            <div className="mt-4 pt-3 space-y-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Items</span>
                <span className="text-slate-200">Rs. {order.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Shipping</span>
                <span className="text-green-400 font-semibold">Free</span>
              </div>
              <div className="flex justify-between font-bold pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <span className="text-white">Total</span>
                <span className="text-violet-400">Rs. {order.totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="rounded-2xl p-6" style={cardStyle}>
          <h2 className="font-black text-white mb-5 text-sm uppercase tracking-wider">Items Ordered</h2>
          <div className="space-y-4">
            {order.items.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="flex gap-4 items-center pb-4 last:pb-0 last:border-0"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <img
                  src={item.product.images?.[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=7c3aed&color=fff`}
                  alt={item.product.name}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{item.product.name}</p>
                  <p className="text-xs text-slate-600 mt-0.5">Sold by: {item.seller?.storeName || item.seller?.name}</p>
                  <p className="text-xs text-slate-500 mt-1">× {item.quantity} · Rs. {item.price.toLocaleString()} each</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-white font-bold">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                  {order.status === 'delivered' && user?.role === 'buyer' && (
                    <button onClick={() => setReviewForm({ productId: item.product._id, rating: 5, comment: '' })}
                      className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 mt-2 transition-colors font-medium">
                      <Star size={11} /> Leave Review
                    </button>
                  )}
                  {user?.role === 'buyer' && item.seller && (
                    <button onClick={async () => {
                      const { data } = await api.post('/chat/start', { otherUserId: item.seller._id });
                      router.push(`/chat?id=${data._id}`);
                    }} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 mt-1 transition-colors font-medium">
                      <MessageCircle size={11} /> Chat Seller
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Review Modal */}
        <AnimatePresence>
          {reviewForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md rounded-3xl p-7 shadow-2xl"
                style={{ background: 'rgba(10,10,25,0.95)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(24px)' }}
              >
                <div className="absolute top-0 left-8 right-8 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(236,72,153,0.5), transparent)' }} />
                <h3 className="font-black text-white text-xl mb-5">Write a Review</h3>
                <div className="flex gap-2 mb-5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} onClick={() => setReviewForm(p => p ? { ...p, rating: s } : p)}>
                      <Star size={30} className={`transition-all duration-150 ${s <= reviewForm.rating ? 'text-amber-400 fill-amber-400 scale-110' : 'text-slate-700'}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewForm.comment}
                  onChange={e => setReviewForm(p => p ? { ...p, comment: e.target.value } : p)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none resize-none mb-5"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                />
                <div className="flex gap-3">
                  <button onClick={() => setReviewForm(null)} className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    Cancel
                  </button>
                  <button onClick={submitReview} disabled={submitting || !reviewForm.comment.trim()}
                    className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all duration-300 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}>
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
