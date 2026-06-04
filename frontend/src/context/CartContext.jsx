import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../utils/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items,   setItems]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [open,    setOpen]    = useState(false);

  const cargarCarrito = useCallback(async () => {
    if (!user || user.rol !== "Usuario") return;
    try {
      setLoading(true);
      const { data } = await api.get("/carrito");
      setItems(data.data.items || []);
      setTotal(data.data.total || 0);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { cargarCarrito(); }, [cargarCarrito]);

  const agregar = async (productoId, cantidad = 1) => {
    await api.post("/carrito/agregar", { productoId, cantidad });
    await cargarCarrito();
    setOpen(true);
  };

  const eliminarItem = async (productoId) => {
    await api.delete(`/carrito/item/${productoId}`);
    await cargarCarrito();
  };

  const vaciar = async () => {
    await api.delete("/carrito");
    await cargarCarrito();
  };

  const confirmar = async () => {
    const { data } = await api.post("/carrito/confirmar");
    await cargarCarrito();
    return data.data;
  };

  const totalItems = items.reduce((s, i) => s + i.Cantidad, 0);

  return (
    <CartContext.Provider value={{
      items, total, totalItems, loading, open, setOpen,
      agregar, eliminarItem, vaciar, confirmar, cargarCarrito,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
