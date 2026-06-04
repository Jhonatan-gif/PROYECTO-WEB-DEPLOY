import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";

export default function HistorialPage() {
  const [compras,  setCompras]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expandido, setExpandido] = useState({});

  useEffect(() => {
    api.get("/carrito/historial")
       .then(r => setCompras(r.data.data || []))
       .catch(console.error)
       .finally(() => setLoading(false));
  }, []);

  const toggleExpand = key =>
    setExpandido(prev => ({ ...prev, [key]: !prev[key] }));

  const totalGastado = compras.reduce((s, c) => s + c.total, 0);

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🧾 Historial de Compras</h1>
          <p className="text-sm text-gray-500">Todas tus compras con precios personalizados</p>
        </div>

        {/* Resumen */}
        {!loading && compras.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="card bg-blue-50 border-blue-200">
              <p className="text-xs text-blue-600 font-medium">Total compras</p>
              <p className="text-2xl font-bold text-blue-700">{compras.length}</p>
            </div>
            <div className="card bg-green-50 border-green-200">
              <p className="text-xs text-green-600 font-medium">Total gastado</p>
              <p className="text-2xl font-bold text-green-700">${totalGastado.toFixed(2)}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_,i) => <div key={i} className="card animate-pulse h-20"/>)}
          </div>
        ) : compras.length === 0 ? (
          <div className="card text-center py-16 text-gray-400">
            <span className="text-5xl block mb-3">🧾</span>
            <p className="font-medium">Aun no tienes compras</p>
            <a href="/catalogo" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
              Ir al catalogo
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {compras.map((compra, idx) => {
              const key   = idx;
              const fecha = new Date(compra.fecha);
              return (
                <div key={key} className="card p-0 overflow-hidden">
                  {/* Cabecera de la compra */}
                  <button
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpand(key)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm">
                        #{compras.length - idx}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-800 text-sm">
                          {fecha.toLocaleDateString("es-EC", { day:"2-digit", month:"long", year:"numeric" })}
                        </p>
                        <p className="text-xs text-gray-400">
                          {fecha.toLocaleTimeString("es-EC", { hour:"2-digit", minute:"2-digit" })} —
                          {" "}{compra.items.length} {compra.items.length === 1 ? "producto" : "productos"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-blue-700 text-lg">${compra.total.toFixed(2)}</span>
                      <span className="text-gray-400 text-sm">{expandido[key] ? "▲" : "▼"}</span>
                    </div>
                  </button>

                  {/* Detalle expandido */}
                  {expandido[key] && (
                    <div className="border-t border-gray-100 px-5 py-4">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="text-xs text-gray-400 border-b border-gray-100">
                            <th className="pb-2 text-left font-medium">Producto</th>
                            <th className="pb-2 text-right font-medium">Cant.</th>
                            <th className="pb-2 text-right font-medium">Precio Unit.</th>
                            <th className="pb-2 text-right font-medium">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {compra.items.map((item, i) => (
                            <tr key={i}>
                              <td className="py-2">
                                <p className="font-medium text-gray-800">{item.Producto}</p>
                                <p className="text-xs text-gray-400">{item.SKU} · {item.Categoria}</p>
                              </td>
                              <td className="py-2 text-right text-gray-600">{item.Cantidad}</td>
                              <td className="py-2 text-right text-gray-600">${parseFloat(item.PrecioUnitario).toFixed(2)}</td>
                              <td className="py-2 text-right font-semibold text-gray-800">${parseFloat(item.Subtotal).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="border-t-2 border-gray-200">
                          <tr>
                            <td colSpan={3} className="pt-2 text-right font-bold text-gray-700">Total</td>
                            <td className="pt-2 text-right font-bold text-blue-700 text-base">${compra.total.toFixed(2)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
