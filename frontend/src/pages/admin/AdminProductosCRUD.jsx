import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";
import Modal from "../../components/ui/Modal";

const EMPTY = { SKU: "", Nombre: "", Descripcion: "", PrecioBase: "", Categoria: "" };

export default function AdminProductosCRUD() {
  const [productos, setProductos] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [editId,    setEditId]    = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState("");
  const [search,    setSearch]    = useState("");

  const cargar = () => {
    setLoading(true);
    api.get("/products").then(r => setProductos(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  function abrirCrear() { setForm(EMPTY); setEditId(null); setError(""); setModal(true); }
  function abrirEditar(p) {
    setForm({ SKU: p.SKU, Nombre: p.Nombre, Descripcion: p.Descripcion || "", PrecioBase: p.PrecioBase, Categoria: p.Categoria || "" });
    setEditId(p.productoId);
    setError("");
    setModal(true);
  }

  async function guardar() {
    if (!form.SKU || !form.Nombre || !form.PrecioBase)
      return setError("SKU, Nombre y Precio Base son requeridos");
    setSaving(true); setError("");
    try {
      if (editId) await api.put(`/admin/productos/${editId}`, form);
      else        await api.post("/admin/productos", form);
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.response?.data?.error || "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  async function eliminar(id, nombre) {
    if (!confirm(`Eliminar "${nombre}"?`)) return;
    try {
      await api.delete(`/admin/productos/${id}`);
      cargar();
    } catch (e) {
      alert(e.response?.data?.error || "Error al eliminar");
    }
  }

  const filtrados = productos.filter(p =>
    p.Nombre?.toLowerCase().includes(search.toLowerCase()) ||
    p.SKU?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">📦 Productos</h1>
            <p className="text-sm text-gray-500">Crear, editar y eliminar productos del catalogo</p>
          </div>
          <button onClick={abrirCrear} className="btn-primary gap-2">
            + Nuevo Producto
          </button>
        </div>

        <input
          type="text" placeholder="Buscar producto..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="card p-0 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">SKU</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Categoria</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Precio Base</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Stock</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(4)].map((_,i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-gray-100 animate-pulse rounded"/></td></tr>
                ))
              ) : filtrados.map(p => (
                <tr key={p.productoId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.SKU}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{p.Nombre}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{p.Categoria || "—"}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-800">${parseFloat(p.PrecioBase).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{(p.stockDisponible || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => abrirEditar(p)}
                        className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        Editar
                      </button>
                      <button onClick={() => eliminar(p.productoId, p.Nombre)}
                        className="text-xs px-3 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtrados.length === 0 && (
            <div className="text-center py-12 text-gray-400">No se encontraron productos</div>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? "Editar Producto" : "Nuevo Producto"}>
        <div className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
              <input value={form.SKU} onChange={e => setForm({...form, SKU: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="PRD-001"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Precio Base *</label>
              <input type="number" step="0.01" min="0" value={form.PrecioBase}
                onChange={e => setForm({...form, PrecioBase: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"/>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input value={form.Nombre} onChange={e => setForm({...form, Nombre: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nombre del producto"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <input value={form.Categoria} onChange={e => setForm({...form, Categoria: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Lacteos, Bebidas..."/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <textarea value={form.Descripcion} onChange={e => setForm({...form, Descripcion: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Descripcion del producto..."/>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={guardar} disabled={saving} className="btn-primary flex-1">
              {saving ? "Guardando..." : editId ? "Guardar Cambios" : "Crear Producto"}
            </button>
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancelar</button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
