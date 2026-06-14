'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Bell, User, Search, Menu, X, LogOut, Package, Store, MessageCircle, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import api from '@/lib/api';

interface Notification {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  link?: string;
  createdAt: string;
}

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore(s => s.count());
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(r => setNotifications(r.data)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/products?search=${encodeURIComponent(search.trim())}`);
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-dark shadow-2xl' : 'bg-transparent'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <Store size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">ShopNest</span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 mx-8 max-w-xl">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2 glass rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition"
              />
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Cart (buyers only) */}
                {user.role === 'buyer' && (
                  <Link href="/cart" className="relative p-2 glass rounded-xl hover:bg-white/10 transition">
                    <ShoppingCart size={20} className="text-slate-300" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {cartCount > 9 ? '9+' : cartCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* Notifications */}
                <div ref={notifRef} className="relative">
                  <button onClick={() => setNotifOpen(v => !v)} className="relative p-2 glass rounded-xl hover:bg-white/10 transition">
                    <Bell size={20} className="text-slate-300" />
                    {unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 top-12 w-80 glass-dark rounded-2xl shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                          <span className="font-semibold text-white">Notifications</span>
                          {unread > 0 && <button onClick={markAllRead} className="text-xs text-purple-400 hover:text-purple-300">Mark all read</button>}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center text-slate-500 text-sm">No notifications</div>
                          ) : notifications.slice(0, 10).map(n => (
                            <div key={n._id} onClick={() => { n.link && router.push(n.link); setNotifOpen(false); }}
                              className={`p-3 border-b border-white/5 cursor-pointer hover:bg-white/5 transition ${!n.read ? 'bg-purple-500/5' : ''}`}>
                              <div className="flex items-start gap-2">
                                {!n.read && <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />}
                                <div className={!n.read ? '' : 'ml-4'}>
                                  <p className="text-sm font-medium text-white">{n.title}</p>
                                  <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                                  <p className="text-xs text-slate-600 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Chat */}
                <Link href="/chat" className="p-2 glass rounded-xl hover:bg-white/10 transition">
                  <MessageCircle size={20} className="text-slate-300" />
                </Link>

                {/* Profile */}
                <div ref={profileRef} className="relative">
                  <button onClick={() => setProfileOpen(v => !v)} className="flex items-center gap-2 glass rounded-xl px-3 py-2 hover:bg-white/10 transition">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-white max-w-[80px] truncate">{user.name}</span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 top-12 w-48 glass-dark rounded-2xl shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-white/10">
                          <p className="font-medium text-white text-sm">{user.name}</p>
                          <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                        </div>
                        {user.role === 'buyer' ? (
                          <>
                            <Link href="/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <Package size={14} /> My Orders
                            </Link>
                            <Link href="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <User size={14} /> Profile
                            </Link>
                          </>
                        ) : (
                          <>
                            <Link href="/seller/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <Store size={14} /> Dashboard
                            </Link>
                            <Link href="/seller/products" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <Package size={14} /> My Products
                            </Link>
                            <Link href="/seller/orders" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <Package size={14} /> Orders
                            </Link>
                            <Link href="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition">
                              <User size={14} /> Profile
                            </Link>
                          </>
                        )}
                        <button onClick={() => { logout(); setProfileOpen(false); router.push('/'); }}
                          className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition border-t border-white/10">
                          <LogOut size={14} /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white transition">Login</Link>
                <Link href="/register" className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl hover:opacity-90 transition">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(v => !v)} className="md:hidden p-2 glass rounded-xl">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="md:hidden pb-4">
              <form onSubmit={handleSearch} className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
                  className="w-full pl-9 pr-4 py-2.5 glass rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
