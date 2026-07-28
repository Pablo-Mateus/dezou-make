import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '../types/CartItem';
import { Product, ProductVariant } from '../../catalog/types/Product';

interface CartState {
  items: CartItem[];
  addItem: (product: Product, variant?: ProductVariant) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clearCart: () => void;
}

// Selectors (derived state, safe for React re-renders)
export const selectTotalItems = (state: CartState) =>
  state.items.reduce((total, item) => total + item.quantity, 0);

export const selectTotalAmount = (state: CartState) =>
  state.items.reduce((total, item) => total + item.product.price * item.quantity, 0);

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product: Product, variant?: ProductVariant) => {
        set((state) => {
          const existingItem = state.items.find(item => 
            item.product.id === product.id && item.variant?.id === variant?.id
          );

          const maxStock = variant ? variant.stock : product.stockQuantity;

          if (existingItem) {
            const newQuantity = existingItem.quantity + 1;
            if (newQuantity > maxStock) return state;

            return {
              items: state.items.map(item =>
                (item.product.id === product.id && item.variant?.id === variant?.id)
                  ? { ...item, quantity: newQuantity }
                  : item
              )
            };
          }

          if (maxStock <= 0) return state; // Don't add if no stock

          return { items: [...state.items, { product, variant, quantity: 1 }] };
        });
      },

      removeItem: (productId: string, variantId?: string) => {
        set((state) => ({
          items: state.items.filter(item => 
            !(item.product.id === productId && item.variant?.id === variantId)
          )
        }));
      },

      updateQuantity: (productId: string, quantity: number, variantId?: string) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantId);
          return;
        }

        set((state) => ({
          items: state.items.map(item => {
            if (item.product.id === productId && item.variant?.id === variantId) {
              const maxStock = item.variant ? item.variant.stock : item.product.stockQuantity;
              return { ...item, quantity: Math.min(quantity, maxStock) };
            }
            return item;
          })
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'dezou-make-cart-storage',
    }
  )
);
