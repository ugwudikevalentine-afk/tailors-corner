import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItemMeasurements {
  chartSize?: number | string;
  desiredLength?: number | string;
  waist?: number | string;
  hip?: number | string;
  hips?: number | string;
  lap?: number | string;
  length?: number | string;
  trouserLength?: number | string;
}

export interface CartItem {
  id?: string | number;
  productId: string | number;
  name: string;
  price: number;
  image?: string;
  color?: string;
  colorName?: string;
  size?: string | number;
  standardSize?: number;
  trouserLength?: number;
  isCustom?: boolean;
  sizingMode?: 'standard' | 'custom';
  measurements?: CartItemMeasurements;
  customMeasurements?: {
    waist: number;
    hip: number;
    lap: number;
    trouserLength: number;
  };
  quantity: number;
}

export interface CartCtx {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  addToCart: (item: CartItem) => void;
  removeItem: (index: number) => void;
  remove: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  updateQty: (index: number, quantity: number) => void;
  clearCart: () => void;
  clear: () => void;
  count: number;
  totalItems: number;
  totalPrice: number;
  subtotal: number;
  isOpen: boolean;
  drawerOpen: boolean;
  setIsOpen: (open: boolean) => void;
  setDrawerOpen: (open: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartCtx | null>(null);

const STORAGE_KEY = 'tailors_corner_cart_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  }, [items]);

  const addItem = (rawItem: CartItem) => {
    const item: CartItem = {
      ...rawItem,
      colorName: rawItem.colorName || rawItem.color,
      size: rawItem.size || (rawItem.standardSize ? `Size ${rawItem.standardSize}` : 'Custom'),
      measurements: rawItem.measurements || (
        rawItem.sizingMode === 'standard'
          ? {
              chartSize: rawItem.standardSize,
              desiredLength: rawItem.trouserLength,
              length: rawItem.trouserLength,
            }
          : {
              waist: rawItem.customMeasurements?.waist,
              hips: rawItem.customMeasurements?.hip,
              hip: rawItem.customMeasurements?.hip,
              lap: rawItem.customMeasurements?.lap,
              length: rawItem.customMeasurements?.trouserLength,
              trouserLength: rawItem.customMeasurements?.trouserLength,
            }
      ),
    };

    setItems((prev) => {
      const existingIdx = prev.findIndex(
        (it) =>
          it.productId === item.productId &&
          (it.color === item.color || it.colorName === item.colorName) &&
          it.size === item.size &&
          it.trouserLength === item.trouserLength
      );

      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += item.quantity;
        return copy;
      }
      return [...prev, item];
    });
  };

  const addToCart = addItem;

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const remove = removeItem;

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(index);
      return;
    }
    setItems((prev) => {
      const copy = [...prev];
      if (copy[index]) {
        copy[index] = { ...copy[index], quantity };
      }
      return copy;
    });
  };

  const updateQty = updateQuantity;

  const clearCart = () => setItems([]);
  const clear = clearCart;

  const totalItems = items.reduce((acc, it) => acc + (it.quantity || 1), 0);
  const count = totalItems;
  const totalPrice = items.reduce((acc, it) => acc + it.price * (it.quantity || 1), 0);
  const subtotal = totalPrice;

  const openCart = () => setDrawerOpen(true);
  const closeCart = () => setDrawerOpen(false);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        addToCart,
        removeItem,
        remove,
        updateQuantity,
        updateQty,
        clearCart,
        clear,
        count,
        totalItems,
        totalPrice,
        subtotal,
        isOpen: drawerOpen,
        drawerOpen,
        setIsOpen: setDrawerOpen,
        setDrawerOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};