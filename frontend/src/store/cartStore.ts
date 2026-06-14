import { create } from 'zustand';

export interface CartItem {
  _id: string;
  product: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
  seller: string;
  sellerName: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item) => {
    const existing = get().items.find(i => i.product === item.product);
    if (existing) {
      set({ items: get().items.map(i => i.product === item.product ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) } : i) });
    } else {
      set({ items: [...get().items, item] });
    }
  },

  removeItem: (productId) => set({ items: get().items.filter(i => i.product !== productId) }),

  updateQty: (productId, qty) => {
    if (qty <= 0) { get().removeItem(productId); return; }
    set({ items: get().items.map(i => i.product === productId ? { ...i, quantity: Math.min(qty, i.stock) } : i) });
  },

  clearCart: () => set({ items: [] }),

  total: () => get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),

  count: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
}));
