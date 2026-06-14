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
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  images: string[];
  stock: number;
  sold: number;
  ratings: number;
  isActive: boolean;
}

const emptyForm = { name: '', description: '', price: '', originalPrice: '', category: 'Electronics', images: [''], stock: '', tags: '' };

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
    const payload = {
      name: form.name, description: form.description, price: Number(form.price),
      originalPrice: Number(form.originalPrice) || 0, category: form.category,
      images: form.images.filter(Boolean), stock: Number(form.stock),
    };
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Package size={28} className="text-purple-400" /> My Products</h1>
            <p className="text-slate-400 mt-1">{products.length} products</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition text-sm">
            <Plus size={16} /> Add Product
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="shimmer h-48 rounded-2xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <Package size={48} className="mx-auto mb-4 text-slate-600" />
            <p className="text-slate-400 text-lg mb-2">No products yet</p>
            <button onClick={openAdd} className="text-purple-400 hover:text-purple-300 transition">Add your first product →</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p, i) => (
              <motion.div key={p._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl overflow-hidden">
                <div className="relative">
                  <img src={p.images[0] || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6c63ff&color=fff`}
                    alt={p.name} className="w-full h-40 object-cover" />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button onClick={() => openEdit(p)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-white/20 transition">
                      <Edit2 size={13} className="text-white" />
                    </button>
                    <button onClick={() => setDeleteId(p._id)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-red-500/30 transition">
                      <Trash2 size={13} className="text-red-400" />
                    </button>
                  </div>
                  {p.stock === 0 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">Out of Stock</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-medium text-white truncate mb-1">{p.name}</p>
                  <p className="text-xs text-purple-400 mb-3">{p.category}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-bold">Rs. {p.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-400">Sold: {p.sold}</span>
                  </div>
                  {/* Stock control */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Stock:</span>
                    <input type="number" defaultValue={p.stock} min={0}
                      onBlur={e => { const v = Number(e.target.value); if (v !== p.stock) updateStock(p._id, v); }}
                      className="w-20 px-2 py-1 glass rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-purple-500" />
                    <span className={`ml-auto text-xs font-medium ${p.stock === 0 ? 'text-red-400' : p.stock < 5 ? 'text-yellow-400' : 'text-green-400'}`}>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="glass-dark rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h2 className="font-bold text-white text-lg">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Product Name *</label>
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. iPhone 15 Pro"
                    className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block">Description *</label>
                  <textarea required value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} placeholder="Describe your product..."
                    className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Price (Rs.) *</label>
                    <input required type="number" min={0} value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} placeholder="0"
                      className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Original Price (Rs.)</label>
                    <input type="number" min={0} value={form.originalPrice} onChange={e => setForm(p => ({ ...p, originalPrice: e.target.value }))} placeholder="For discount"
                      className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Category *</label>
                    <select required value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full px-4 py-3 glass rounded-xl text-white text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-purple-500">
                      {categories.map(c => <option key={c} value={c} className="bg-[#1a1a2e]">{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Stock *</label>
                    <input required type="number" min={0} value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} placeholder="0"
                      className="w-full px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block flex items-center gap-1"><ImageIcon size={11} /> Image URLs</label>
                  {form.images.map((img, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input value={img} onChange={e => { const imgs = [...form.images]; imgs[idx] = e.target.value; setForm(p => ({ ...p, images: imgs })); }}
                        placeholder={`Image URL ${idx + 1}`}
                        className="flex-1 px-4 py-2.5 glass rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                      {form.images.length > 1 && (
                        <button type="button" onClick={() => setForm(p => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))} className="text-red-400 hover:text-red-300"><X size={14} /></button>
                      )}
                    </div>
                  ))}
                  {form.images.length < 5 && (
                    <button type="button" onClick={() => setForm(p => ({ ...p, images: [...p.images, ''] }))} className="text-xs text-purple-400 hover:text-purple-300 transition">
                      + Add another image URL
                    </button>
                  )}
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-3 glass text-slate-300 rounded-xl text-sm hover:bg-white/10 transition">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl text-sm hover:opacity-90 disabled:opacity-60 transition flex items-center justify-center gap-2">
                    <Save size={15} /> {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="glass-dark rounded-2xl p-6 w-full max-w-sm text-center">
              <Trash2 size={36} className="text-red-400 mx-auto mb-4" />
              <h3 className="font-bold text-white text-lg mb-2">Delete Product?</h3>
              <p className="text-slate-400 text-sm mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 glass text-slate-300 rounded-xl text-sm hover:bg-white/10 transition">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500/80 hover:bg-red-500 text-white font-semibold rounded-xl text-sm transition">Delete</button>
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
