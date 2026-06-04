import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

function ProductCard({ producto }) {
  const { agregar } = useCart();
  const [cantidad,  setCantidad]  = useState(1);
  const [agregando, setAgregando] = useState(false);
  const [ok,        setOk]        = useState(false);

  const variacion  = producto.porcentajeVariacion || producto.PorcentajeVariacion || 0;
  const precio     = producto.precio     || producto.PrecioFinal  || 0;
  const precioBase = producto.PrecioBase || producto.precioBase   || 0;
  const stock      = producto.stockDisponible || producto.StockTotal || 0;

  async function handleAgregar() {
    setAgregando(true);
    try {
      await agregar(producto.productoId, cantidad);
      setOk(true);
      setTimeout(() => setOk(false), 2000);
    } catch (e) {
      alert(e.response?.data?.error || "Error al agregar");
    } finally {
      setAgregando(false);
    }
  }

  return (
    <div className="card hover:shadow-md transition-all duration-200 flex flex-col">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 truncate">{producto.Nombre}</h3>
          <p className="text-xs text-gray-400 font-mono">{producto.SKU}</p>
          {producto.Categoria && <span className="badge badge-blue mt-1 text-xs">{producto.Categoria}</span>}
        </div>
      </div>

      {producto.Descripcion && (
        <p className="text-xs text-gray-500 mb-3 flex-1 line-clamp-2">{producto.Descripcion}</p>
      )}

      {/* Precio */}
      <div className="mt-auto space-y-3">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Tu precio</p>
              <p className="text-2xl font-bold text-blue-700">${precio.toFixed(2)}</p>
              {precioBase !== precio && (
                <p className="text-xs text-gray-400 line-through">${precioBase.toFixed(2)}</p>
              )}
            </div>
            {Math.abs(variacion) >= 0.5 && (
              <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${variacion < 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {variacion < 0 ? "▼" : "▲"} {Math.abs(variacion).toFixed(1)}%
              </span>
            )}
          </div>
        </div>

        {/* Etiquetas */}
        <div className="flex flex-wrap gap-1">
          {(producto.etiquetaPromocion || producto.EtiquetaPromocion) && (
            <span className="badge badge-green text-xs">🏷️ {producto.etiquetaPromocion || producto.EtiquetaPromocion}</span>
          )}
          {(producto.mensajeUrgencia || producto.MensajeUrgencia) && (
            <span className="badge badge-orange text-xs">⏰ {producto.mensajeUrgencia || producto.MensajeUrgencia}</span>
          )}
        </div>

        {/* Control de cantidad + agregar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setCantidad(q => Math.max(1, q - 1))}
              className="px-2 py-1.5 text-gray-500 hover:bg-gray-100 transition-colors text-sm font-bold">−</button>
            <span className="px-3 py-1.5 text-sm font-medium text-gray-800 min-w-[2rem] text-center">{cantidad}</span>
            <button onClick={() => setCantidad(q => Math.min(stock, q + 1))}
              className="px-2 py-1.5 text-gray-500 hover:bg-gray-100 transition-colors text-sm font-bold">+</button>
          </div>
          <button
            onClick={handleAgregar}
            disabled={agregando || ok || stock === 0}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all
              ${ok ? "bg-green-500 text-white" :
                stock === 0 ? "bg-gray-100 text-gray-400 cursor-not-allowed" :
                "bg-blue-600 hover:bg-blue-700 text-white"}`}
          >
            {ok ? "✓ Agregado" : agregando ? "..." : stock === 0 ? "Sin stock" : "Agregar"}
          </button>
        </div>

        <p className="text-xs text-gray-400 text-right">
          Stock: {stock.toLocaleString()} uds
          {(producto.diasParaVencer || producto.DiasParaVencer) &&
            ` · Vence en ${producto.diasParaVencer || producto.DiasParaVencer}d`}
        </p>
      </div>
    </div>
  );
}

export default function CatalogoPage() {
  const { user } = useAuth();
  const [productos, setProductos] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [categoria, setCategoria] = useState("TODAS");

  useEffect(() => {
    api.get("/products")
       .then(r => setProductos(r.data.data || []))
       .catch(console.error)
       .finally(() => setLoading(false));
  }, []);

  const categorias = ["TODAS", ...new Set(productos.map(p => p.Categoria).filter(Boolean))];
  const filtrados  = productos.filter(p =>
    (categoria === "TODAS" || p.Categoria === categoria) &&
    (p.Nombre?.toLowerCase().includes(search.toLowerCase()) ||
     p.SKU?.toLowerCase().includes(search.toLowerCase()))
  );

  const tipoBadge = { VIP:"badge-yellow", B2B:"badge-blue", B2C:"badge-green" }[user?.tipoNegocio] || "badge-green";

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">🛒 Catalogo</h1>
            <p className="text-sm text-gray-500">Precios en tiempo real para tu perfil</p>
          </div>
          <span className={`badge ${tipoBadge} text-sm`}>
            {user?.tipoNegocio === "VIP" ? "⭐" : user?.tipoNegocio === "B2B" ? "🏭" : "👤"} {user?.tipoNegocio}
          </span>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-4 text-white text-sm">
          💡 Precios exclusivos para tu segmento <strong>{user?.tipoNegocio}</strong> calculados en tiempo real.
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Buscar producto..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          <div className="flex gap-2 flex-wrap">
            {categorias.map(c => (
              <button key={c} onClick={() => setCategoria(c)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors border
                  ${categoria === c ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_,i) => <div key={i} className="card animate-pulse h-72 bg-gray-100"/>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtrados.map(p => <ProductCard key={p.productoId} producto={p}/>)}
          </div>
        )}

        {!loading && filtrados.length === 0 && (
          <div className="card text-center py-16 text-gray-400">
            <span className="text-5xl block mb-3">🔍</span>
            <p className="font-medium">No se encontraron productos</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
