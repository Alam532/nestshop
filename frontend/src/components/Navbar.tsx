'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Bell, User, Search, Menu, X, LogOut, Package, Store, MessageCircle, ChevronDown, Zap } from 'lucide-react';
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
    const onScroll = () => setScrolled(window.scrollY > 20);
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
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass-dark shadow-2xl shadow-black/40 border-b border-white/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-600 to-pink-500 blur-sm opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center shadow-lg">
                <Store size={16} className="text-white" />
              </div>
            </div>
            <span className="text-lg font-bold gradient-text tracking-tight">ShopNest</span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 mx-8 max-w-lg">
            <div className="relative w-full group">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 transition-all duration-300 outline-none"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
                onFocus={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
                }}
                onBlur={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            {user ? (
              <>
                {/* Cart */}
                {user.role === 'buyer' && (
                  <Link href="/cart" className="relative p-2.5 rounded-xl hover:bg-white/8 transition-all duration-200 group">
                    <ShoppingCart size={19} className="text-slate-400 group-hover:text-white transition-colors" />
                    {cartCount > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-pink-500 to-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg"
                      >
                        {cartCount > 9 ? '9+' : cartCount}
                      </motion.span>
                    )}
                  </Link>
                )}

                {/* Notifications */}
                <div ref={notifRef} className="relative">
                  <button
                    onClick={() => setNotifOpen(v => !v)}
                    className="relative p-2.5 rounded-xl hover:bg-white/8 transition-all duration-200 group"
                  >
                    <Bell size={19} className="text-slate-400 group-hover:text-white transition-colors" />
                    {unread > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-br from-violet-500 to-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg pulse-glow">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50 shadow-2xl shadow-black/60"
                        style={{
                          background: 'rgba(8, 8, 20, 0.95)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          backdropFilter: 'blur(24px)',
                        }}
                      >
                        <div className="p-4 border-b border-white/8 flex items-center justify-between">
                          <span className="font-semibold text-white text-sm">Notifications</span>
                          {unread > 0 && (
                            <button onClick={markAllRead} className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-medium">
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-8 text-center">
                              <Bell size={24} className="mx-auto mb-2 text-slate-600" />
                              <p className="text-slate-500 text-sm">No notifications yet</p>
                            </div>
                          ) : notifications.slice(0, 10).map(n => (
                            <div
                              key={n._id}
                              onClick={() => { n.link && router.push(n.link); setNotifOpen(false); }}
                              className={`p-3.5 border-b border-white/5 cursor-pointer hover:bg-white/4 transition-all ${!n.read ? 'bg-violet-500/5' : ''}`}
                            >
                              <div className="flex items-start gap-2.5">
                                {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 flex-shrink-0" />}
                                <div className={!n.read ? '' : 'ml-4'}>
                                  <p className="text-sm font-medium text-white">{n.title}</p>
                                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                                  <p className="text-xs text-slate-700 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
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
                <Link href="/chat" className="p-2.5 rounded-xl hover:bg-white/8 transition-all duration-200 group">
                  <MessageCircle size={19} className="text-slate-400 group-hover:text-white transition-colors" />
                </Link>

                {/* Profile */}
                <div ref={profileRef} className="relative">
                  <button
                    onClick={() => setProfileOpen(v => !v)}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/8 transition-all duration-200 group"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-violet-500/25">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-white/80 group-hover:text-white transition-colors max-w-[80px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown size={13} className={`text-slate-500 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        className="absolute right-0 top-12 w-52 rounded-2xl overflow-hidden z-50 shadow-2xl shadow-black/60"
                        style={{
                          background: 'rgba(8, 8, 20, 0.95)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          backdropFilter: 'blur(24px)',
                        }}
                      >
                        <div className="p-3.5 border-b border-white/8">
                          <p className="font-semibold text-white text-sm">{user.name}</p>
                          <p className="text-xs text-slate-500 capitalize mt-0.5">{user.role}</p>
                        </div>
                        <div className="p-1.5">
                          {user.role === 'buyer' ? (
                            <>
                              <Link href="/orders" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <Package size={14} className="text-violet-400" /> My Orders
                              </Link>
                              <Link href="/profile" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <User size={14} className="text-violet-400" /> Profile
                              </Link>
                            </>
                          ) : (
                            <>
                              <Link href="/seller/dashboard" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <Store size={14} className="text-violet-400" /> Dashboard
                              </Link>
                              <Link href="/seller/products" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <Package size={14} className="text-violet-400" /> My Products
                              </Link>
                              <Link href="/seller/orders" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <Package size={14} className="text-violet-400" /> Orders
                              </Link>
                              <Link href="/profile" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/6 transition-all">
                                <User size={14} className="text-violet-400" /> Profile
                              </Link>
                            </>
                          )}
                        </div>
                        <div className="p-1.5 border-t border-white/8">
                          <button
                            onClick={() => { logout(); setProfileOpen(false); router.push('/'); }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                          >
                            <LogOut size={14} /> Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors font-medium">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-all duration-300 glow-btn"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              className="md:hidden p-2.5 rounded-xl hover:bg-white/8 transition-all ml-1"
            >
              <AnimatePresence mode="wait">
                {mobileOpen ? (
                  <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X size={19} className="text-slate-300" />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu size={19} className="text-slate-300" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="md:hidden pb-4 overflow-hidden"
            >
              <form onSubmit={handleSearch} className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-500 outline-none"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}
                />
              </form>
              {!user && (
                <div className="flex gap-2 mt-3">
                  <Link href="/login" className="flex-1 py-2.5 text-sm text-center text-slate-300 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>Login</Link>
                  <Link href="/register" className="flex-1 py-2.5 text-sm text-center text-white font-semibold rounded-xl" style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>Sign Up</Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom glow line when scrolled */}
      {scrolled && (
        <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.3), rgba(236,72,153,0.3), transparent)' }} />
      )}
    </motion.nav>
  );
}
