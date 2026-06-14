'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingCart, Star, Heart } from 'lucide-react';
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

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to add to cart'); return; }
    if (user.role === 'seller') { toast.error('Sellers cannot buy products'); return; }
    if (product.stock === 0) { toast.error('Out of stock'); return; }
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
  };

  const imgSrc = !imgError && product.images[0] ? product.images[0] : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6c63ff&color=fff&size=400`;

  return (
    <motion.div whileHover={{ y: -4 }} className="glass rounded-2xl overflow-hidden group cursor-pointer">
      <Link href={`/products/${product._id}`}>
        <div className="relative overflow-hidden">
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {discount > 0 && (
            <div className="absolute top-2 left-2 bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
              -{discount}%
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">Out of Stock</span>
            </div>
          )}
          <button onClick={(e) => { e.preventDefault(); setWished(v => !v); }}
            className="absolute top-2 right-2 w-8 h-8 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Heart size={14} className={wished ? 'text-pink-400 fill-pink-400' : 'text-slate-400'} />
          </button>
        </div>

        <div className="p-4">
          <p className="text-xs text-purple-400 mb-1 truncate">{product.seller?.storeName || product.seller?.name}</p>
          <h3 className="text-sm font-medium text-white mb-2 line-clamp-2 leading-snug">{product.name}</h3>

          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={11} className={i < Math.floor(product.ratings) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
            ))}
            <span className="text-xs text-slate-500 ml-1">({product.numReviews})</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-white">Rs. {product.price.toLocaleString()}</span>
              {discount > 0 && <span className="text-xs text-slate-500 line-through ml-2">Rs. {product.originalPrice.toLocaleString()}</span>}
            </div>
          </div>
        </div>
      </Link>

      {user?.role === 'buyer' && product.stock > 0 && (
        <div className="px-4 pb-4">
          <button onClick={handleAddToCart}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-purple-600/80 to-pink-500/80 hover:from-purple-600 hover:to-pink-500 text-white text-sm font-medium rounded-xl transition-all">
            <ShoppingCart size={14} /> Add to Cart
          </button>
        </div>
      )}
    </motion.div>
  );
}
