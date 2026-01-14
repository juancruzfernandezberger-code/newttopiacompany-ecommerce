import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Store del carrito con persistencia en localStorage
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // Productos en el carrito
      
      // Agregar producto al carrito
      addItem: (product, size) => {
        const items = get().items;
        const existingItem = items.find(
          item => item.id === product.id && item.size === size
        );

        if (existingItem) {
          // Si ya existe, incrementar cantidad
          set({
            items: items.map(item =>
              item.id === product.id && item.size === size
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          });
        } else {
          // Si no existe, agregar nuevo
          set({
            items: [...items, { ...product, size, quantity: 1 }]
          });
        }
      },

      // Remover producto del carrito
      removeItem: (productId, size) => {
        set({
          items: get().items.filter(
            item => !(item.id === productId && item.size === size)
          )
        });
      },

      // Actualizar cantidad
      updateQuantity: (productId, size, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, size);
          return;
        }
        set({
          items: get().items.map(item =>
            item.id === productId && item.size === size
              ? { ...item, quantity }
              : item
          )
        });
      },

      // Limpiar carrito
      clearCart: () => set({ items: [] }),

      // Obtener total
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      // Obtener cantidad total de items
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      }
    }),
    {
      name: 'newttopia-cart-storage' // Nombre en localStorage
    }
  )
);