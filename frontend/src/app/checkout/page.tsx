'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MapPin, Phone, User, CreditCard, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });

  useEffect(() => {
    if (!user || user.role !== 'buyer') { router.push('/'); return; }
    if (items.length === 0) { router.push('/cart'); return; }
    setForm({
      fullName: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
      city: '',
      postalCode: '',
    });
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <CreditCard size={28} className="text-purple-400" /> Checkout
        </h1>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <form onSubmit={handleOrder} className="lg:col-span-3 space-y-6">
            <div className="glass rounded-2xl p-6">
              <h2 className="font-bold text-white mb-5 flex items-center gap-2"><MapPin size={18} className="text-purple-400" /> Shipping Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { key: 'fullName', label: 'Full Name', icon: User, placeholder: 'John Doe', col: 1 },
                  { key: 'phone', label: 'Phone', icon: Phone, placeholder: '+92 300 0000000', col: 1 },
                  { key: 'address', label: 'Street Address', icon: MapPin, placeholder: '123 Main St', col: 2 },
                  { key: 'city', label: 'City', icon: MapPin, placeholder: 'Lahore', col: 1 },
                  { key: 'postalCode', label: 'Postal Code', icon: MapPin, placeholder: '54000', col: 1 },
                ].map(field => (
                  <div key={field.key} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                    <label className="text-xs text-slate-400 mb-1.5 block">{field.label}</label>
                    <div className="relative">
                      <field.icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input required value={form[field.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full pl-9 pr-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="font-bold text-white mb-4 flex items-center gap-2"><CreditCard size={18} className="text-purple-400" /> Payment Method</h2>
              <div className="flex items-center gap-3 glass rounded-xl p-4 border border-purple-500/30">
                <div className="w-4 h-4 rounded-full bg-purple-500 border-2 border-purple-400" />
                <span className="text-white text-sm font-medium">Cash on Delivery</span>
                <span className="ml-auto text-xs text-slate-400 glass px-2 py-1 rounded">Available</span>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-2xl hover:opacity-90 disabled:opacity-60 transition-all text-lg flex items-center justify-center gap-2">
              {loading ? 'Placing Order...' : <><CheckCircle size={20} /> Place Order</>}
            </button>
          </form>

          {/* Summary */}
          <div className="lg:col-span-2">
            <div className="glass rounded-2xl p-6 sticky top-20">
              <h2 className="font-bold text-white mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
                {items.map(item => (
                  <motion.div key={item.product} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 items-center">
                    <img
                      src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=6c63ff&color=fff`}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{item.name}</p>
                      <p className="text-xs text-slate-400">× {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-white">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                  </motion.div>
                ))}
              </div>
              <div className="border-t border-white/10 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="text-white">Rs. {total().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Shipping</span>
                  <span className="text-green-400">Free</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-white/10">
                  <span className="text-white">Total</span>
                  <span className="text-purple-400">Rs. {total().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
