import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // [{ product, quantity }]

  function addItem(product, quantity) {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.product_no === product.product_no);
      if (existing) {
        return prev.map((i) =>
          i.product.product_no === product.product_no
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
  }

  function updateQuantity(productNo, quantity) {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.product.product_no !== productNo)
        : prev.map((i) => (i.product.product_no === productNo ? { ...i, quantity } : i))
    );
  }

  function clear() {
    setItems([]);
  }

  const totalAmount = useMemo(
    () => items.reduce((sum, i) => sum + i.product.applied_price * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, clear, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
