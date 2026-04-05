import { create } from 'zustand';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setIsOpen: (isOpen: boolean) => void;
  checkout: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  isOpen: false,
  addToCart: (product) => set((state) => {
    const existing = state.items.find((item) => item.id === product.id);
    if (existing) {
      return {
        items: state.items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      };
    }
    return { items: [...state.items, { ...product, quantity: 1 }], isOpen: true };
  }),
  removeFromCart: (productId) => set((state) => ({
    items: state.items.filter((item) => item.id !== productId)
  })),
  clearCart: () => set({ items: [] }),
  setIsOpen: (isOpen: boolean) => set({ isOpen }),
  checkout: () => set({ items: [], isOpen: false }) // simple clear on checkout
}));
