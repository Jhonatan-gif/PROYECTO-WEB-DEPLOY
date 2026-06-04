import React, { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";

export default function CartDrawer() {
  const { items, total, totalItems, open, setOpen, eliminarItem, vaciar, confirmar, loading } = useCart();
  const [confirmando, setConfirmando] = useState(false);
  const [exito,       setExito]       = useState(null);
  const navigate = useNavigate();

  async function handleConfirmar() {
    setConfirmando(true);
    try {
      const resultado = await confirmar();
      setExito(resultado);
    } catch (err) {
      alert(err.response?.data?.error || "Error al confirmar compra");
    } finally {
      setConfirmando(false);
    }
  }

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setOpen(false)} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-blue-600 text-white">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛒</span>
            <h2 className="font-bold text-lg">Mi Carrito</h2>
            {totalItems > 0 && (
              <span className="bg-white text-blue-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </div>
          <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white text-2xl leading-none">
            &times;
          </button>
        </div>

        {/* Pantalla de exito */}
        {exito ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Compra confirmada</h3>
            <p className="text-gray-500 text-sm mb-4">
              Total pagado: <strong className="text-green-600">${exito.TotalCompra?.toFixed(2)}</strong>
            </p>
            <button
              onClick={() => { setExito(null); setOpen(false); navigate("/historial"); }}
              className="btn-primary"
            >
              Ver historial de compras
            </button>
            <button onClick={() => { setExito(null); setOpen(false); }}
              className="mt-2 text-sm text-gray-500 hover:underline">
              Seguir comprando
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading && (
                <div className="text-center py-8 text-gray-400">Cargando...</div>
              )}
              {!loading && items.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                  <span className="text-5xl block mb-3">🛒</span>
                  <p className="font-medium">El carrito esta vacio</p>
                  <button onClick={() => setOpen(false)} className="mt-3 text-sm text-blue-600 hover:underline">
                    Ver catalogo
                  </button>
                </div>
              )}
              {items.map(item => (
                <div key={item.ProductoId} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{item.Nombre}</p>
                    <p className="text-xs text-gray-400 font-mono">{item.SKU}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">x{item.Cantidad}</span>
                      <span className="text-xs text-gray-400">×</span>
                      <span className="text-xs font-medium text-blue-600">${item.PrecioUnitario?.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-800 text-sm">${item.Subtotal?.toFixed(2)}</p>
                    <button
                      onClick={() => eliminarItem(item.ProductoId)}
                      className="text-xs text-red-400 hover:text-red-600 mt-1"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-100 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Total</span>
                  <span className="text-xl font-bold text-blue-700">${total.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleConfirmar}
                  disabled={confirmando}
                  className="btn-primary w-full py-3 text-base"
                >
                  {confirmando ? "Procesando..." : "Confirmar Compra"}
                </button>
                <button
                  onClick={vaciar}
                  className="w-full text-sm text-gray-400 hover:text-red-500 transition-colors"
                >
                  Vaciar carrito
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
