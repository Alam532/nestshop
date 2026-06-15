'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Store, Save, Camera } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };
const inputCls = "w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250";
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const router = useRouter();

  if (!user) { router.push('/login'); return null; }

  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    address: user.address || '',
    storeName: user.storeName || '',
    storeDescription: user.storeDescription || '',
    avatar: user.avatar || '',
  });
  const [saving, setSaving] = useState(false);

  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)';
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
    e.currentTarget.style.boxShadow = 'none';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <User size={28} className="text-violet-400" /> My Profile
          </h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          {/* Avatar card */}
          <div className="rounded-2xl p-6 mb-5 flex items-center gap-5" style={cardStyle}>
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 8px 24px rgba(124,58,237,0.4)' }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{ background: 'rgba(124,58,237,0.8)', border: '2px solid #030309' }}>
                <Camera size={12} className="text-white" />
              </button>
            </div>
            <div>
              <p className="text-xl font-black text-white">{user.name}</p>
              <p className="text-slate-500 text-sm mt-0.5">{user.email}</p>
              <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                user.role === 'seller'
                  ? 'text-violet-300'
                  : 'text-blue-300'
              }`} style={{
                background: user.role === 'seller' ? 'rgba(124,58,237,0.15)' : 'rgba(96,165,250,0.15)',
                border: user.role === 'seller' ? '1px solid rgba(124,58,237,0.25)' : '1px solid rgba(96,165,250,0.25)',
              }}>
                {user.role}
              </span>
            </div>
          </div>

          <form onSubmit={handleSave}>
            {/* Personal info */}
            <div className="rounded-2xl p-6 mb-5" style={cardStyle}>
              <h2 className="font-black text-white mb-5 text-sm uppercase tracking-wider">Personal Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                    <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="Your name" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-700" />
                    <input value={user.email} disabled
                      className={`${inputCls} opacity-40 cursor-not-allowed`}
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Phone</label>
                    <div className="relative">
                      <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                      <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                        placeholder="+92 300 0000000" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Address</label>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
                      <input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                        placeholder="Your address" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller info */}
            {user.role === 'seller' && (
              <div className="rounded-2xl p-6 mb-5" style={cardStyle}>
                <h2 className="font-black text-white mb-5 text-sm uppercase tracking-wider flex items-center gap-2">
                  <Store size={14} className="text-violet-400" /> Store Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Store Name</label>
                    <input value={form.storeName} onChange={e => setForm(p => ({ ...p, storeName: e.target.value }))}
                      placeholder="Your store name"
                      className="w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250"
                      style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Store Description</label>
                    <textarea value={form.storeDescription} onChange={e => setForm(p => ({ ...p, storeDescription: e.target.value }))}
                      rows={3} placeholder="Tell customers about your store..."
                      className="w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none resize-none transition-all duration-250"
                      style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={saving}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}
              onMouseEnter={e => { if (!saving) { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.35)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
            >
              {saving ? (
                <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</div>
              ) : (
                <><Save size={16} /> Save Changes</>
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
