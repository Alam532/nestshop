'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package, ShoppingBag } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, removeItem, updateQty, total, count, clearCart } = useCartStore();

  if (!user) { router.push('/login'); return null; }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <ShoppingCart size={28} className="text-violet-400" />
            Shopping Cart
            {count() > 0 && <span className="text-lg font-normal text-slate-500">({count()} items)</span>}
          </h1>
        </motion.div>

        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-28">
            <div className="w-28 h-28 rounded-3xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <ShoppingCart size={44} className="text-slate-700" />
            </div>
            <p className="text-xl font-bold text-slate-400 mb-2">Your cart is empty</p>
            <p className="text-slate-600 mb-8 text-sm">Add some products to get started</p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-white font-bold rounded-2xl transition-all duration-300"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}
            >
              <ShoppingBag size={18} /> Browse Products
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 mt-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.product}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-2xl p-4 flex gap-4 items-center hover:border-violet-500/20 transition-colors"
                    style={cardStyle}
                  >
                    <img
                      src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=7c3aed&color=fff`}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.product}`}
                        className="font-semibold text-white hover:text-violet-300 transition-colors text-sm line-clamp-2">
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-600 mt-0.5">{item.sellerName}</p>
                      <p className="text-violet-400 font-bold mt-1.5">Rs. {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <button onClick={() => removeItem(item.product)}
                        className="text-slate-600 hover:text-red-400 transition-colors">
                        <Trash2 size={15} />
                      </button>
                      <div className="flex items-center gap-1 rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <button onClick={() => updateQty(item.product, item.quantity - 1)}
                          className="p-2 text-slate-500 hover:text-white hover:bg-white/5 transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="w-7 text-center text-white text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.product, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-2 text-slate-500 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30">
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="text-white font-bold text-sm">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <button onClick={clearCart}
                className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors mt-2 font-medium">
                <Trash2 size={13} /> Clear cart
              </button>
            </div>

            {/* Order Summary */}
            <div>
              <div className="rounded-2xl p-6 sticky top-20" style={cardStyle}>
                <h2 className="font-black text-white text-lg mb-5">Order Summary</h2>
                <div className="space-y-2.5 mb-5">
                  {items.map(item => (
                    <div key={item.product} className="flex justify-between text-sm">
                      <span className="text-slate-500 truncate mr-2 flex-1">{item.name} × {item.quantity}</span>
                      <span className="text-slate-300 flex-shrink-0">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 mb-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold">Total</span>
                    <span className="text-violet-400 font-black text-xl">Rs. {total().toLocaleString()}</span>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => router.push('/checkout')}
                  className="w-full py-3.5 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.35)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
                >
                  Checkout <ArrowRight size={16} />
                </motion.button>
                <Link href="/products" className="block text-center text-sm text-slate-500 hover:text-slate-300 mt-3 transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
