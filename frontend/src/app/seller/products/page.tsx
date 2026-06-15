'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Package, X, Save, Image as ImageIcon } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Beauty', 'Toys', 'Automotive'];

interface Product {
  _id: string; name: string; description: string; price: number; originalPrice: number;
  category: string; images: string[]; stock: number; sold: number; ratings: number; isActive: boolean;
}

const emptyForm = { name: '', description: '', price: '', originalPrice: '', category: 'Electronics', images: [''], stock: '', tags: '' };
const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };
const inputCls = "w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250";
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };
const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.1)';
};
const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
  e.currentTarget.style.boxShadow = 'none';
};

function SellerProductsContent() {
  const { user } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(searchParams.get('add') === 'true');
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller') { router.push('/'); return; }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products/seller/my-products');
      setProducts(data);
    } catch {} finally { setLoading(false); }
  };

  const openAdd = () => { setEditProduct(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ name: p.name, description: p.description, price: String(p.price), originalPrice: String(p.originalPrice || ''), category: p.category, images: p.images.length ? p.images : [''], stock: String(p.stock), tags: '' });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { name: form.name, description: form.description, price: Number(form.price), originalPrice: Number(form.originalPrice) || 0, category: form.category, images: form.images.filter(Boolean), stock: Number(form.stock) };
    try {
      if (editProduct) {
        const { data } = await api.put(`/products/${editProduct._id}`, payload);
        setProducts(prev => prev.map(p => p._id === editProduct._id ? data : p));
        toast.success('Product updated!');
      } else {
        const { data } = await api.post('/products', payload);
        setProducts(prev => [data, ...prev]);
        toast.success('Product added!');
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); } finally { setDeleteId(null); }
  };

  const updateStock = async (id: string, stock: number) => {
    try {
      await api.put(`/products/${id}`, { stock });
      setProducts(prev => prev.map(p => p._id === id ? { ...p, stock } : p));
      toast.success('Stock updated');
    } catch { toast.error('Failed to update stock'); }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Package size={28} className="text-violet-400" /> My Products
            </h1>
            <p className="text-slate-500 mt-1 text-sm">{products.length} products in your store</p>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 text-white font-bold rounded-xl text-sm transition-all duration-300"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(124,58,237,0.35)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
          >
            <Plus size={16} /> Add Product
          </button>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="shimmer h-56 rounded-2xl" />)}
          </div>
        ) : products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-28 rounded-2xl" style={cardStyle}>
            <Package size={48} className="mx-auto mb-4 text-slate-700" />
            <p className="text-slate-400 text-lg font-bold mb-1">No products yet</p>
            <p className="text-slate-600 text-sm mb-6">Add your first product to start selling</p>
            <button onClick={openAdd} className="text-violet-400 hover:text-violet-300 transition-colors font-semibold">
              Add your first product →
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p, i) => (
              <motion.div key={p._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="rounded-2xl overflow-hidden group transition-all duration-300"
                style={cardStyle}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.25)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
              >
                <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
                  <img src={p.images[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=7c3aed&color=fff`}
                    alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                    <button onClick={() => openEdit(p)}
                      className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
                      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Edit2 size={13} className="text-white" />
                    </button>
                    <button onClick={() => setDeleteId(p._id)}
                      className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
                      style={{ background: 'rgba(239,68,68,0.5)', backdropFilter: 'blur(8px)', border: '1px solid rgba(239,68,68,0.3)' }}>
                      <Trash2 size={13} className="text-white" />
                    </button>
                  </div>
                  {p.stock === 0 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                      <span className="text-white font-bold text-sm px-4 py-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-bold text-white truncate mb-0.5">{p.name}</p>
                  <p className="text-xs text-violet-400 font-medium mb-3">{p.category}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-black">Rs. {p.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 font-medium">Sold: {p.sold}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">Stock:</span>
                    <input type="number" defaultValue={p.stock} min={0}
                      onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; const v = Number(e.target.value); if (v !== p.stock) updateStock(p._id, v); }}
                      className="w-20 px-3 py-1.5 rounded-lg text-white text-xs outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                      onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; }}
                    />
                    <span className={`ml-auto text-xs font-bold ${p.stock === 0 ? 'text-red-400' : p.stock < 5 ? 'text-amber-400' : 'text-green-400'}`}>
                      {p.stock === 0 ? 'Out' : p.stock < 5 ? 'Low' : 'OK'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl"
              style={{ background: 'rgba(8,8,22,0.97)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(24px)' }}
            >
              <div className="absolute top-0 left-8 right-8 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.5), rgba(236,72,153,0.5), transparent)' }} />
              <div className="p-6 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <h2 className="font-black text-white text-lg">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/10">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Product Name *</label>
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. iPhone 15 Pro" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Description *</label>
                  <textarea required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    rows={3} placeholder="Describe your product..."
                    className="w-full px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none resize-none transition-all duration-250"
                    style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Price (Rs.) *</label>
                    <input required type="number" min={0} value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                      placeholder="0" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Original Price</label>
                    <input type="number" min={0} value={form.originalPrice} onChange={e => setForm(p => ({ ...p, originalPrice: e.target.value }))}
                      placeholder="For discount" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Category *</label>
                    <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                      className={inputCls} style={{ ...inputStyle, background: 'rgba(255,255,255,0.05)' }} onFocus={onFocus} onBlur={onBlur}>
                      {categories.map(c => <option key={c} value={c} style={{ background: '#0a0a18' }}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block font-medium uppercase tracking-wider">Stock *</label>
                    <input required type="number" min={0} value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))}
                      placeholder="0" className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 flex items-center gap-1 font-medium uppercase tracking-wider">
                    <ImageIcon size={11} /> Image URLs
                  </label>
                  {form.images.map((img, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input value={img} onChange={e => { const imgs = [...form.images]; imgs[idx] = e.target.value; setForm(p => ({ ...p, images: imgs })); }}
                        placeholder={`Image URL ${idx + 1}`} className={`${inputCls} flex-1`} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                      {form.images.length > 1 && (
                        <button type="button" onClick={() => setForm(p => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))}
                          className="text-red-400 hover:text-red-300 transition-colors px-2">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {form.images.length < 5 && (
                    <button type="button" onClick={() => setForm(p => ({ ...p, images: [...p.images, ''] }))}
                      className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-semibold mt-1">
                      + Add image URL
                    </button>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
                    {saving ? (
                      <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</div>
                    ) : (
                      <><Save size={14} /> {editProduct ? 'Update' : 'Add Product'}</>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm rounded-3xl p-7 text-center shadow-2xl"
              style={{ background: 'rgba(8,8,22,0.97)', border: '1px solid rgba(239,68,68,0.2)', backdropFilter: 'blur(24px)' }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)' }}>
                <Trash2 size={24} className="text-red-400" />
              </div>
              <h3 className="font-black text-white text-lg mb-2">Delete Product?</h3>
              <p className="text-slate-500 text-sm mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteId)}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all duration-300"
                  style={{ background: 'rgba(239,68,68,0.8)', border: '1px solid rgba(239,68,68,0.4)' }}>
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SellerProductsPage() {
  return <Suspense><SellerProductsContent /></Suspense>;
}
