import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";
import Modal from "../../components/ui/Modal";

const EMPTY = { ProductoId: "", NumeroLote: "", Cantidad: "", FechaCaducidad: "", CostoUnitario: "" };

export default function AdminLotesCRUD() {
  const [lotes,     setLotes]     = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [editId,    setEditId]    = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState("");

  const cargar = () => {
    setLoading(true);
    Promise.all([
      api.get("/admin/lotes"),
      api.get("/products"),
    ]).then(([l, p]) => {
      setLotes(l.data.data || []);
      setProductos(p.data.data || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  function abrirCrear() { setForm(EMPTY); setEditId(null); setError(""); setModal(true); }
  function abrirEditar(l) {
    setForm({
      ProductoId:     l.ProductoId,
      NumeroLote:     l.NumeroLote,
      Cantidad:       l.Cantidad,
      FechaCaducidad: l.FechaCaducidad?.substring(0,10),
      CostoUnitario:  l.CostoUnitario,
    });
    setEditId(l.Id);
    setError("");
    setModal(true);
  }

  async function guardar() {
    if (!form.ProductoId || !form.NumeroLote || !form.Cantidad || !form.FechaCaducidad || !form.CostoUnitario)
      return setError("Todos los campos son requeridos");
    setSaving(true); setError("");
    try {
      if (editId) await api.put(`/admin/lotes/${editId}`, form);
      else        await api.post("/admin/lotes", form);
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.response?.data?.error || "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  async function eliminar(id, nombre) {
    if (!confirm(`Eliminar lote "${nombre}"?`)) return;
    try { await api.delete(`/admin/lotes/${id}`); cargar(); }
    catch (e) { alert(e.response?.data?.error || "Error"); }
  }

const NIVEL = (lote) => {
  const d = lote.DiasParaVencer;

  if (d <= 3)  return { cls: "badge-red", label: "Critico" };
  if (d <= 7)  return { cls: "badge-orange", label: "Urgente" };
  if (d <= 15) return { cls: "badge-yellow", label: "Atencion" };

  return { cls: "badge-green", label: "Normal" };
};

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">📋 Lotes de Inventario</h1>
            <p className="text-sm text-gray-500">Gestiona el ingreso y control de lotes</p>
          </div>
          <button onClick={abrirCrear} className="btn-primary">+ Nuevo Lote</button>
        </div>

        <div className="card p-0 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Lote</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Producto</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Cantidad</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Disponible</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Caduca</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Costo</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Estado</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_,i) => <tr key={i}><td colSpan={8} className="px-4 py-4"><div className="h-4 bg-gray-100 animate-pulse rounded"/></td></tr>)
              ) : lotes.map(l => {
                const dias = l.DiasParaVencer;
                const cfg  = dias <= 3  ? { cls:"badge-red",    label:"Critico" } :
                             dias <= 7  ? { cls:"badge-orange",  label:"Urgente" } :
                             dias <= 15 ? { cls:"badge-yellow",  label:"Atencion"} :
                                          { cls:"badge-green",   label:"Normal"  };
                return (
                  <tr key={l.Id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{l.NumeroLote}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{l.Producto}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{l.Cantidad}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">{l.Disponible}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {new Date(l.FechaCaducidad).toLocaleDateString("es-EC")}
                      <span className="ml-1 text-gray-400">({dias}d)</span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">${parseFloat(l.CostoUnitario).toFixed(2)}</td>
                    <td className="px-4 py-3 text-center"><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => abrirEditar(l)}
                          className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">Editar</button>
                        <button onClick={() => eliminar(l.Id, l.NumeroLote)}
                          className="text-xs px-3 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">Eliminar</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && lotes.length === 0 && (
            <div className="text-center py-12 text-gray-400">No hay lotes registrados</div>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? "Editar Lote" : "Nuevo Lote"}>
        <div className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Producto *</label>
            <select value={form.ProductoId} onChange={e => setForm({...form, ProductoId: e.target.value})}
              disabled={!!editId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50">
              <option value="">Seleccionar producto...</option>
              {productos.map(p => <option key={p.productoId} value={p.productoId}>{p.SKU} — {p.Nombre}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Numero de Lote *</label>
              <input value={form.NumeroLote} onChange={e => setForm({...form, NumeroLote: e.target.value})}
                disabled={!!editId}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                placeholder="LOT-001-A"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad *</label>
              <input type="number" min="1" value={form.Cantidad} onChange={e => setForm({...form, Cantidad: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="100"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Caducidad *</label>
              <input type="date" value={form.FechaCaducidad} onChange={e => setForm({...form, FechaCaducidad: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Costo Unitario *</label>
              <input type="number" step="0.01" min="0" value={form.CostoUnitario} onChange={e => setForm({...form, CostoUnitario: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"/>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={guardar} disabled={saving} className="btn-primary flex-1">
              {saving ? "Guardando..." : editId ? "Guardar Cambios" : "Crear Lote"}
            </button>
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancelar</button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
