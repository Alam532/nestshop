'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, MessageCircle, Package, Store, ChevronLeft, ChevronRight, Minus, Plus, Heart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  buyer: { name: string; avatar: string };
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  images: string[];
  ratings: number;
  numReviews: number;
  sold: number;
  stock: number;
  category: string;
  seller: { _id: string; name: string; storeName: string; storeDescription: string; avatar: string };
}

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const addItem = useCartStore(s => s.addItem);
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/reviews/product/${id}`),
    ]).then(([p, r]) => {
      setProduct(p.data);
      setReviews(r.data);
    }).catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!user) { toast.error('Please login'); router.push('/login'); return; }
    if (user.role === 'seller') { toast.error('Sellers cannot buy'); return; }
    if (!product || product.stock === 0) { toast.error('Out of stock'); return; }
    addItem({ _id: product._id, product: product._id, name: product.name, price: product.price, image: product.images[0] || '', quantity: qty, stock: product.stock, seller: product.seller._id, sellerName: product.seller.storeName || product.seller.name });
    toast.success('Added to cart!');
  };

  const handleChat = async () => {
    if (!user) { router.push('/login'); return; }
    if (!product) return;
    try {
      const { data } = await api.post('/chat/start', { otherUserId: product.seller._id, productId: product._id });
      router.push(`/chat?id=${data._id}`);
    } catch { toast.error('Could not start chat'); }
  };

  const discount = product && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  if (loading) return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24">
        <div className="grid lg:grid-cols-2 gap-10">
          <div className="shimmer rounded-2xl" style={{ aspectRatio: '4/3' }} />
          <div className="space-y-4">
            <div className="shimmer h-8 rounded-xl w-3/4" />
            <div className="shimmer h-4 rounded-xl w-1/2" />
            <div className="shimmer h-24 rounded-xl" />
            <div className="shimmer h-12 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        {/* Back */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-slate-500 hover:text-white mb-8 transition-colors text-sm font-medium group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back
        </motion.button>

        <div className="grid lg:grid-cols-2 gap-10 mb-16">
          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="relative rounded-2xl overflow-hidden mb-3 group" style={cardStyle}>
              <AnimatePresence mode="wait">
                <motion.img
                  key={imgIdx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  src={product.images[imgIdx] || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=7c3aed&color=fff&size=600`}
                  alt={product.name}
                  className="w-full object-cover"
                  style={{ aspectRatio: '4/3' }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

              {product.images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx(v => (v - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <ChevronLeft size={18} className="text-white" />
                  </button>
                  <button onClick={() => setImgIdx(v => (v + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <ChevronRight size={18} className="text-white" />
                  </button>
                </>
              )}

              {discount > 0 && (
                <div className="absolute top-3 left-3 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #ec4899, #f43f5e)' }}>
                  -{discount}%
                </div>
              )}

              {/* Wishlist */}
              <button
                onClick={() => setWished(v => !v)}
                className="absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
                style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <Heart size={16} className={wished ? 'text-pink-400 fill-pink-400' : 'text-white'} />
              </button>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden transition-all duration-200"
                    style={{
                      border: i === imgIdx ? '2px solid #7c3aed' : '2px solid rgba(255,255,255,0.08)',
                      boxShadow: i === imgIdx ? '0 0 12px rgba(124,58,237,0.4)' : 'none',
                    }}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            {/* Badges */}
            <div className="flex items-center gap-2 mb-4">
              <span className="badge-purple">{product.category}</span>
              {product.stock > 0 ? (
                <span className="badge-green">In Stock ({product.stock})</span>
              ) : (
                <span style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.25)', padding: '3px 10px', borderRadius: '20px', fontSize: '12px' }}>Out of Stock</span>
              )}
            </div>

            <h1 className="text-2xl font-black text-white mb-4 leading-tight tracking-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} className={i < Math.floor(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-slate-700 fill-slate-700'} />
                ))}
              </div>
              <span className="text-sm text-slate-500">({product.numReviews} reviews)</span>
              <span className="text-sm text-slate-600">· {product.sold} sold</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6 p-4 rounded-2xl" style={cardStyle}>
              <span className="text-4xl font-black text-white">Rs. {product.price.toLocaleString()}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-slate-600 line-through">Rs. {product.originalPrice.toLocaleString()}</span>
                  <span className="text-pink-400 font-bold text-sm">{discount}% off</span>
                </>
              )}
            </div>

            <p className="text-slate-400 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Seller */}
            <div className="rounded-2xl p-4 mb-6 flex items-center gap-3" style={cardStyle}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                {(product.seller.storeName || product.seller.name).charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{product.seller.storeName || product.seller.name}</p>
                <p className="text-xs text-slate-500">Verified Seller</p>
              </div>
              {user && user.role === 'buyer' && (
                <button onClick={handleChat}
                  className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300 px-3 py-1.5 rounded-xl transition-all duration-200"
                  style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
                  <MessageCircle size={13} /> Chat Seller
                </button>
              )}
            </div>

            {/* Quantity + Cart */}
            {user?.role === 'buyer' && product.stock > 0 && (
              <>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm text-slate-400 font-medium">Quantity:</span>
                  <div className="flex items-center gap-1 rounded-xl overflow-hidden" style={cardStyle}>
                    <button onClick={() => setQty(v => Math.max(1, v - 1))}
                      className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                      <Minus size={14} />
                    </button>
                    <span className="w-10 text-center text-white font-bold text-sm">{qty}</span>
                    <button onClick={() => setQty(v => Math.min(product.stock, v + 1))}
                      className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleAddToCart}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 text-white font-bold rounded-xl transition-all duration-300"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.35)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { handleAddToCart(); router.push('/checkout'); }}
                    className="flex-1 py-3.5 text-white font-bold rounded-xl transition-all duration-300"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.1)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.3)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)'; }}
                  >
                    Buy Now
                  </motion.button>
                </div>
              </>
            )}

            {!user && (
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push('/login')}
                className="w-full py-3.5 text-white font-bold rounded-xl transition-all duration-300"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 20px rgba(124,58,237,0.35)' }}
              >
                Login to Buy
              </motion.button>
            )}
          </motion.div>
        </div>

        {/* Reviews */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Star size={20} className="text-amber-400 fill-amber-400" />
            <h2 className="text-xl font-black text-white">Reviews ({reviews.length})</h2>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl p-12 text-center" style={cardStyle}>
              <Star size={36} className="mx-auto mb-3 text-slate-700" />
              <p className="text-slate-500 font-medium">No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map((review, i) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl p-5 hover:border-violet-500/20 transition-colors"
                  style={cardStyle}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                      {review.buyer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-white text-sm">{review.buyer.name}</p>
                        <p className="text-xs text-slate-600">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-0.5 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={11} className={i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700 fill-slate-700'} />
                        ))}
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed">{review.comment}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
