'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingCart, Star, MessageCircle, Package, Store, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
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
          <div className="shimmer rounded-2xl h-96" />
          <div className="space-y-4">
            <div className="shimmer h-8 rounded w-3/4" />
            <div className="shimmer h-4 rounded w-1/2" />
            <div className="shimmer h-24 rounded" />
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
        <button onClick={() => router.back()} className="flex items-center gap-1 text-slate-400 hover:text-white mb-6 transition text-sm">
          <ChevronLeft size={16} /> Back
        </button>

        <div className="grid lg:grid-cols-2 gap-10 mb-12">
          {/* Images */}
          <div>
            <div className="relative glass rounded-2xl overflow-hidden mb-4 group">
              <img
                src={product.images[imgIdx] || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6c63ff&color=fff&size=600`}
                alt={product.name}
                className="w-full h-96 object-cover"
              />
              {product.images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx(v => (v - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => setImgIdx(v => (v + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
              {discount > 0 && <div className="absolute top-3 left-3 bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-lg">-{discount}%</div>}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${i === imgIdx ? 'border-purple-500' : 'border-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs glass px-3 py-1 rounded-full text-purple-300">{product.category}</span>
              {product.stock > 0 ? (
                <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full">In Stock ({product.stock})</span>
              ) : (
                <span className="text-xs bg-red-500/20 text-red-400 px-3 py-1 rounded-full">Out of Stock</span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-white mb-4 leading-snug">{product.name}</h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < Math.floor(product.ratings) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                ))}
              </div>
              <span className="text-sm text-slate-400">({product.numReviews} reviews)</span>
              <span className="text-sm text-slate-500">• {product.sold} sold</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-bold text-white">Rs. {product.price.toLocaleString()}</span>
              {discount > 0 && <span className="text-xl text-slate-500 line-through">Rs. {product.originalPrice.toLocaleString()}</span>}
              {discount > 0 && <span className="text-pink-400 font-semibold">{discount}% off</span>}
            </div>

            <p className="text-slate-400 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Seller info */}
            <div className="glass rounded-xl p-4 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                {(product.seller.storeName || product.seller.name).charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-white text-sm">{product.seller.storeName || product.seller.name}</p>
                <p className="text-xs text-slate-400">Seller</p>
              </div>
              {user && user.role === 'buyer' && (
                <button onClick={handleChat} className="ml-auto flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 glass px-3 py-1.5 rounded-xl transition">
                  <MessageCircle size={12} /> Chat
                </button>
              )}
            </div>

            {user?.role === 'buyer' && product.stock > 0 && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-slate-400">Quantity:</span>
                  <div className="flex items-center gap-2 glass rounded-xl px-1">
                    <button onClick={() => setQty(v => Math.max(1, v - 1))} className="p-2 text-slate-400 hover:text-white transition"><Minus size={14} /></button>
                    <span className="w-8 text-center text-white font-medium text-sm">{qty}</span>
                    <button onClick={() => setQty(v => Math.min(product.stock, v + 1))} className="p-2 text-slate-400 hover:text-white transition"><Plus size={14} /></button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={handleAddToCart}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition">
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                  <button onClick={() => { handleAddToCart(); router.push('/checkout'); }}
                    className="flex-1 py-3 glass text-white font-semibold rounded-xl hover:bg-white/10 transition">
                    Buy Now
                  </button>
                </div>
              </>
            )}

            {!user && (
              <button onClick={() => router.push('/login')}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-xl hover:opacity-90 transition">
                Login to Buy
              </button>
            )}
          </motion.div>
        </div>

        {/* Reviews */}
        <div>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Star size={20} className="text-yellow-400" /> Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center text-slate-500">
              <Star size={36} className="mx-auto mb-3 opacity-30" />
              <p>No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map(review => (
                <motion.div key={review._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {review.buyer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-white text-sm">{review.buyer.name}</p>
                        <p className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-0.5 my-1.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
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
