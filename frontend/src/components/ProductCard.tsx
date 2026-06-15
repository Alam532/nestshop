'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingCart, Star, Heart, Zap } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice: number;
  images: string[];
  ratings: number;
  numReviews: number;
  sold: number;
  seller: { name: string; storeName: string };
  stock: number;
}

export default function ProductCard({ product }: { product: Product }) {
  const { user } = useAuthStore();
  const addItem = useCartStore(s => s.addItem);
  const [wished, setWished] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [adding, setAdding] = useState(false);

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to add to cart'); return; }
    if (user.role === 'seller') { toast.error('Sellers cannot buy products'); return; }
    if (product.stock === 0) { toast.error('Out of stock'); return; }
    setAdding(true);
    addItem({
      _id: product._id,
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '',
      quantity: 1,
      stock: product.stock,
      seller: '',
      sellerName: product.seller?.storeName || product.seller?.name || '',
    });
    toast.success('Added to cart!');
    setTimeout(() => setAdding(false), 600);
  };

  const imgSrc = !imgError && product.images[0]
    ? product.images[0]
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=7c3aed&color=fff&size=400`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.3)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 60px rgba(124,58,237,0.15), 0 0 0 1px rgba(124,58,237,0.1)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      <Link href={`/products/${product._id}`}>
        {/* Image */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Discount badge */}
          {discount > 0 && (
            <div
              className="absolute top-2.5 left-2.5 text-white text-[11px] font-bold px-2 py-1 rounded-lg"
              style={{ background: 'linear-gradient(135deg, #ec4899, #f43f5e)' }}
            >
              -{discount}%
            </div>
          )}

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
              <span className="text-white font-semibold text-sm glass px-4 py-1.5 rounded-xl">Out of Stock</span>
            </div>
          )}

          {/* Wishlist button */}
          <motion.button
            onClick={(e) => { e.preventDefault(); setWished(v => !v); }}
            whileTap={{ scale: 0.85 }}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
            style={{
              background: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Heart size={14} className={wished ? 'text-pink-400 fill-pink-400' : 'text-white'} />
          </motion.button>

          {/* Quick add flash */}
          {adding && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 bg-violet-500/20 flex items-center justify-center"
            >
              <Zap size={32} className="text-violet-300" />
            </motion.div>
          )}
        </div>

        {/* Content */}
        <div className="p-3.5">
          <p className="text-xs text-violet-400 mb-1 truncate font-medium">
            {product.seller?.storeName || product.seller?.name}
          </p>
          <h3 className="text-sm font-medium text-white mb-2 line-clamp-2 leading-snug" style={{ fontSize: '13.5px' }}>
            {product.name}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-1 mb-2.5">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={11}
                  className={i < Math.floor(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-slate-700 fill-slate-700'}
                />
              ))}
            </div>
            <span className="text-[11px] text-slate-600">({product.numReviews})</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-white">Rs. {product.price.toLocaleString()}</span>
            {discount > 0 && (
              <span className="text-xs text-slate-600 line-through">Rs. {product.originalPrice.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>

      {/* Add to cart button */}
      {user?.role === 'buyer' && product.stock > 0 && (
        <div className="px-3.5 pb-3.5">
          <motion.button
            onClick={handleAddToCart}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-300"
            style={{
              background: adding ? 'linear-gradient(135deg, #5b21b6, #9d174d)' : 'linear-gradient(135deg, rgba(124,58,237,0.7), rgba(236,72,153,0.7))',
              border: '1px solid rgba(124,58,237,0.3)',
            }}
            onMouseEnter={e => {
              if (!adding) {
                (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, #7c3aed, #ec4899)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.4)';
              }
            }}
            onMouseLeave={e => {
              if (!adding) {
                (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, rgba(124,58,237,0.7), rgba(236,72,153,0.7))';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }
            }}
          >
            <ShoppingCart size={14} />
            {adding ? 'Added!' : 'Add to Cart'}
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
