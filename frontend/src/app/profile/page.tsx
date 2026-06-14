'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Store, Save } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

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
        <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <User size={28} className="text-purple-400" /> My Profile
        </h1>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Avatar */}
          <div className="glass rounded-2xl p-6 mb-6 flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-bold text-white">{user.name}</p>
              <p className="text-slate-400 text-sm">{user.email}</p>
              <span className={`inline-block mt-2 text-xs font-medium px-3 py-1 rounded-full capitalize ${user.role === 'seller' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                {user.role}
              </span>
            </div>
          </div>

          <form onSubmit={handleSave} className="glass rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-white mb-2">Personal Information</h2>

            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Full Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Your name"
                  className="w-full pl-9 pr-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={user.email} disabled
                  className="w-full pl-9 pr-4 py-3 glass rounded-xl text-slate-500 text-sm cursor-not-allowed opacity-60" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block">Phone</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+92 300 0000000"
                    className="w-full pl-9 pr-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block">Address</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="Your address"
                    className="w-full pl-9 pr-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
              </div>
            </div>

            {user.role === 'seller' && (
              <>
                <div className="border-t border-white/10 pt-5">
                  <h2 className="font-bold text-white mb-4 flex items-center gap-2"><Store size={16} /> Store Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 mb-1.5 block">Store Name</label>
                      <input value={form.storeName} onChange={e => setForm(p => ({ ...p, storeName: e.target.value }))} placeholder="Your store name"
                        className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1.5 block">Store Description</label>
                      <textarea value={form.storeDescription} onChange={e => setForm(p => ({ ...p, storeDescription: e.target.value }))} rows={3} placeholder="Tell customers about your store..."
                        className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
                    </div>
                  </div>
                </div>
              </>
            )}

            <button type="submit" disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-60 transition flex items-center justify-center gap-2">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
