'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, ShoppingBag, Eye, EyeOff, User, Mail, Lock, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, loading } = useAuthStore();
  const [role, setRole] = useState<'buyer' | 'seller'>(searchParams.get('role') as 'buyer' | 'seller' || 'buyer');
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', storeName: '', storeDescription: '' });

  useEffect(() => {
    const r = searchParams.get('role');
    if (r === 'seller' || r === 'buyer') setRole(r);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { email } = await register({ ...form, role });
      toast.success('OTP sent to your email!');
      router.push(`/verify-otp?email=${encodeURIComponent(email)}&role=${role}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  const inputCls = "w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-slate-600 text-sm outline-none transition-all duration-250";
  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)';
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden orbit-bg">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="orb-float absolute w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)', top: '-200px', right: '-200px', filter: 'blur(40px)' }} />
        <div className="orb-float absolute w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)', bottom: '-100px', left: '-100px', filter: 'blur(40px)', animationDelay: '3s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-lg relative"
      >
        {/* Glow */}
        <div className="absolute inset-0 rounded-3xl blur-2xl"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(236,72,153,0.15))', transform: 'scale(0.95) translateY(8px)' }} />

        <div className="relative rounded-3xl p-8 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(24px)' }}
        >
          {/* Top line */}
          <div className="absolute top-0 left-8 right-8 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.6), rgba(236,72,153,0.6), transparent)' }} />

          {/* Header */}
          <div className="text-center mb-7">
            <div className="relative w-14 h-14 mx-auto mb-4">
              <div className="absolute inset-0 rounded-2xl blur-md opacity-60"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }} />
              <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 8px 24px rgba(124,58,237,0.4)' }}>
                <Store size={24} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Create Account</h1>
            <p className="text-slate-500 mt-1 text-sm">Join the ShopNest community</p>
          </div>

          {/* Role selector */}
          <div className="flex rounded-2xl p-1 mb-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            {(['buyer', 'seller'] as const).map(r => (
              <motion.button
                key={r}
                onClick={() => setRole(r)}
                whileTap={{ scale: 0.97 }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  role === r ? 'text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                }`}
                style={role === r ? {
                  background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
                  boxShadow: '0 4px 16px rgba(124,58,237,0.35)',
                } : {}}
              >
                {r === 'buyer' ? <ShoppingBag size={15} /> : <Store size={15} />}
                {r === 'buyer' ? 'I want to Buy' : 'I want to Sell'}
              </motion.button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Name + Phone */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Full name" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
              </div>
              <div className="relative">
                <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
              </div>
            </div>

            {/* Email */}
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" required value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="Email address" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type={showPass ? 'text' : 'password'} required minLength={6} value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Password (min 6 chars)" className={`${inputCls} pr-10`} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
              <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {/* Address */}
            <div className="relative">
              <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                placeholder="Address (optional)" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
            </div>

            {/* Seller fields */}
            <AnimatePresence>
              {role === 'seller' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                  className="space-y-3.5 overflow-hidden"
                >
                  <div className="pt-1 pb-1 flex items-center gap-3">
                    <div className="h-px flex-1" style={{ background: 'rgba(124,58,237,0.2)' }} />
                    <span className="text-xs text-violet-400 font-semibold uppercase tracking-wider">Store Details</span>
                    <div className="h-px flex-1" style={{ background: 'rgba(124,58,237,0.2)' }} />
                  </div>
                  <div className="relative">
                    <Store size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input required={role === 'seller'} value={form.storeName} onChange={e => setForm(p => ({ ...p, storeName: e.target.value }))}
                      placeholder="Store name" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <textarea value={form.storeDescription} onChange={e => setForm(p => ({ ...p, storeDescription: e.target.value }))}
                    placeholder="Store description (optional)" rows={3}
                    className="w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none resize-none transition-all duration-250"
                    style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 text-white font-bold rounded-xl flex items-center justify-center gap-2 mt-2 transition-all duration-300 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)', boxShadow: '0 4px 20px rgba(124,58,237,0.4)' }}
              onMouseEnter={e => { if (!loading) { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.4)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                <>Create {role === 'buyer' ? 'Buyer' : 'Seller'} Account <ArrowRight size={16} /></>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>;
}
