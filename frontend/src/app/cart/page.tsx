'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, removeItem, updateQty, total, count, clearCart } = useCartStore();

  if (!user) { router.push('/login'); return null; }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <ShoppingCart size={28} className="text-purple-400" /> Shopping Cart
          <span className="text-lg font-normal text-slate-400">({count()} items)</span>
        </h1>

        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <div className="w-24 h-24 glass rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart size={36} className="text-slate-600" />
            </div>
            <p className="text-xl text-slate-400 mb-2">Your cart is empty</p>
            <p className="text-slate-600 mb-6">Add some products to get started</p>
            <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition">
              <Package size={16} /> Browse Products
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 mt-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div key={item.product} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="glass rounded-2xl p-4 flex gap-4 items-center">
                    <img
                      src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=6c63ff&color=fff`}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.product}`} className="font-medium text-white hover:text-purple-300 transition text-sm line-clamp-2">{item.name}</Link>
                      <p className="text-xs text-slate-500 mt-0.5">{item.sellerName}</p>
                      <p className="text-purple-400 font-semibold mt-1">Rs. {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <button onClick={() => removeItem(item.product)} className="text-slate-500 hover:text-red-400 transition">
                        <Trash2 size={15} />
                      </button>
                      <div className="flex items-center gap-2 glass rounded-xl px-1">
                        <button onClick={() => updateQty(item.product, item.quantity - 1)} className="p-1.5 text-slate-400 hover:text-white"><Minus size={12} /></button>
                        <span className="w-6 text-center text-white text-sm">{item.quantity}</span>
                        <button onClick={() => updateQty(item.product, item.quantity + 1)} disabled={item.quantity >= item.stock} className="p-1.5 text-slate-400 hover:text-white disabled:opacity-40"><Plus size={12} /></button>
                      </div>
                      <p className="text-white font-semibold text-sm">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-300 transition flex items-center gap-1">
                <Trash2 size={13} /> Clear cart
              </button>
            </div>

            {/* Summary */}
            <div>
              <div className="glass rounded-2xl p-6 sticky top-20">
                <h2 className="font-bold text-white text-lg mb-5">Order Summary</h2>
                <div className="space-y-3 mb-5">
                  {items.map(item => (
                    <div key={item.product} className="flex justify-between text-sm">
                      <span className="text-slate-400 truncate mr-2">{item.name} × {item.quantity}</span>
                      <span className="text-white flex-shrink-0">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/10 pt-3 flex justify-between font-bold">
                    <span className="text-white">Total</span>
                    <span className="text-purple-400 text-lg">Rs. {total().toLocaleString()}</span>
                  </div>
                </div>
                <button onClick={() => router.push('/checkout')}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2">
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
                <Link href="/products" className="block text-center text-sm text-slate-400 hover:text-white mt-3 transition">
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
