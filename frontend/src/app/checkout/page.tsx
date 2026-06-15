'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MapPin, Phone, User, CreditCard, CheckCircle, Lock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

const inputCls = "w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250";
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };
const onFocus = (e: React.FocusEvent<HTMLInputElement>) => {
  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
};
const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
  e.currentTarget.style.boxShadow = 'none';
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', address: '', city: '', postalCode: '' });

  useEffect(() => {
    if (!user || user.role !== 'buyer') { router.push('/'); return; }
    if (items.length === 0) { router.push('/cart'); return; }
    setForm({ fullName: user.name || '', phone: user.phone || '', address: user.address || '', city: '', postalCode: '' });
    setReady(true);
  }, [user, items, router]);

  if (!ready) return null;

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product: i.product, quantity: i.quantity })),
        shippingAddress: form,
        paymentMethod: 'Cash on Delivery',
      });
      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/orders/${data._id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'fullName', label: 'Full Name', icon: User, placeholder: 'John Doe', col: 1 },
    { key: 'phone', label: 'Phone', icon: Phone, placeholder: '+92 300 0000000', col: 1 },
    { key: 'address', label: 'Street Address', icon: MapPin, placeholder: '123 Main Street', col: 2 },
    { key: 'city', label: 'City', icon: MapPin, placeholder: 'Lahore', col: 1 },
    { key: 'postalCode', label: 'Postal Code', icon: MapPin, placeholder: '54000', col: 1 },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <CreditCard size={28} className="text-violet-400" /> Checkout
          </h1>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Form */}
          <form onSubmit={handleOrder} className="lg:col-span-3 space-y-5">
            {/* Shipping */}
            <div className="rounded-2xl p-6" style={cardStyle}>
              <h2 className="font-black text-white mb-5 flex items-center gap-2 text-sm">
                <MapPin size={16} className="text-violet-400" /> Shipping Address
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {fields.map(field => (
                  <div key={field.key} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">{field.label}</label>
                    <div className="relative">
                      <field.icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                      <input
                        required
                        value={form[field.key as keyof typeof form]}
                        onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className={inputCls}
                        style={inputStyle}
                        onFocus={onFocus}
                        onBlur={onBlur}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment */}
            <div className="rounded-2xl p-6" style={cardStyle}>
              <h2 className="font-black text-white mb-4 flex items-center gap-2 text-sm">
                <Lock size={16} className="text-violet-400" /> Payment Method
              </h2>
              <div className="flex items-center gap-3 rounded-xl p-4"
                style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
                <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
                <span className="text-white text-sm font-semibold">Cash on Delivery</span>
                <span className="ml-auto text-xs text-green-400 font-medium px-2 py-1 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)' }}>Available</span>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 text-white font-black rounded-2xl text-base flex items-center justify-center gap-2.5 transition-all duration-300 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 24px rgba(124,58,237,0.4)' }}
              onMouseEnter={e => { if (!loading) { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 24px rgba(124,58,237,0.4)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
            >
              {loading ? (
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Placing Order...
                </div>
              ) : (
                <><CheckCircle size={20} /> Place Order</>
              )}
            </motion.button>
          </form>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl p-6 sticky top-20" style={cardStyle}>
              <h2 className="font-black text-white mb-5 text-sm uppercase tracking-wider">Order Summary</h2>
              <div className="space-y-3 mb-5 max-h-64 overflow-y-auto pr-1">
                {items.map(item => (
                  <motion.div key={item.product} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 items-center">
                    <img
                      src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=7c3aed&color=fff`}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{item.name}</p>
                      <p className="text-xs text-slate-600">× {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-white flex-shrink-0">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                  </motion.div>
                ))}
              </div>

              <div className="space-y-2 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="text-white font-medium">Rs. {total().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Shipping</span>
                  <span className="text-green-400 font-semibold">Free</span>
                </div>
                <div className="flex justify-between items-center pt-3 mt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                  <span className="text-white font-black">Total</span>
                  <span className="text-violet-400 font-black text-xl">Rs. {total().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
