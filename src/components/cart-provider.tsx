"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartArtwork = { path: string; name: string } | null;

export type CartDesign = { json: string; preview: string } | null;

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  productName: string;
  options: Record<string, string>;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  optionsLabel: string;
  artwork: CartArtwork;
  design: CartDesign;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "key">) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "prime_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      if (typeof window === "undefined") return [];
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as CartItem[];
    } catch {
      return [];
    }
  });
  const [ready, setReady] = useState(true);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or unavailable — keep the cart in memory for this session.
    }
  }, [items, ready]);

  const addItem = useCallback((item: Omit<CartItem, "key">) => {
    setItems((current) => [...current, { ...item, key: crypto.randomUUID() }]);
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    const next = Math.max(1, Math.min(20, Math.floor(quantity)));
    setItems((current) =>
      current.map((item) =>
        item.key === key
          ? { ...item, quantity: next, lineTotal: item.unitPrice * next }
          : item
      )
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
      addItem,
      removeItem,
      setQuantity,
      clear,
      ready,
    }),
    [items, addItem, removeItem, setQuantity, clear, ready]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}