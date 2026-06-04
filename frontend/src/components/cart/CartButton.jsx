import React from "react";
import { useCart } from "../../context/CartContext";

export default function CartButton() {
  const { totalItems, setOpen } = useCart();
  return (
    <button
      onClick={() => setOpen(true)}
      className="relative p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
    >
      <span className="text-xl">🛒</span>
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold
                         w-5 h-5 rounded-full flex items-center justify-center">
          {totalItems > 9 ? "9+" : totalItems}
        </span>
      )}
    </button>
  );
}
