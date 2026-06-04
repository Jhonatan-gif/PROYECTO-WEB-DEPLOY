import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";
import Modal from "../../components/ui/Modal";

const TIPO_META = {
  TIPO_NEGOCIO_B2B:  { icon: "🏭", grupo: "Tipo Cliente" },
  TIPO_NEGOCIO_B2C:  { icon: "👤", grupo: "Tipo Cliente" },
  TIPO_NEGOCIO_VIP:  { icon: "⭐", grupo: "Tipo Cliente" },
  STOCK_BAJO:        { icon: "📉", grupo: "Stock" },
  SOBRESTOCK:        { icon: "📦", grupo: "Stock" },
  CADUCIDAD_CRITICA: { icon: "🔴", grupo: "Caducidad" },
  CADUCIDAD_PRONTO:  { icon: "🟠", grupo: "Caducidad" },
  CADUCIDAD_NORMAL:  { icon: "🟡", grupo: "Caducidad" },
  ALTA_DEMANDA:      { icon: "📈", grupo: "Demanda" },
  BAJA_DEMANDA:      { icon: "📊", grupo: "Demanda" },
};

export default function AdminReglasCRUD() {
  const [reglas,  setReglas]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ Descripcion: "", FactorMultiplicador: "", Activo: true });
  const [editId,  setEditId]  = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");

  const cargar = () => {
    setLoading(true);
    api.get("/admin/reglas").then(r => setReglas(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  function abrirEditar(r) {
    setForm({ Descripcion: r.Descripcion, FactorMultiplicador: r.FactorMultiplicador, Activo: r.Activo });
    setEditId(r.Id);
    setError("");
    setModal(true);
  }

  async function guardar() {
    const f = parseFloat(form.FactorMultiplicador);
    if (!f || f <= 0 || f > 5) return setError("El factor debe ser un numero entre 0.01 y 5.00");
    setSaving(true); setError("");
    try {
      await api.put(`/admin/reglas/${editId}`, form);
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.response?.data?.error || "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  // Agrupar reglas
  const grupos = {};
  reglas.forEach(r => {
    const g = TIPO_META[r.TipoRegla]?.grupo || "Otros";
    if (!grupos[g]) grupos[g] = [];
    grupos[g].push(r);
  });

  const pct = f => {
    const v = ((f - 1) * 100).toFixed(1);
    return f > 1 ? `+${v}% recargo` : f < 1 ? `${v}% descuento` : "Sin cambio";
  };
  const pctColor = f => f > 1 ? "text-red-600" : f < 1 ? "text-green-600" : "text-gray-400";

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">⚙️ Reglas de Precios</h1>
          <p className="text-sm text-gray-500">Modifica los factores del motor de precios dinamicos</p>
        </div>

        {/* Formula */}
        <div className="card bg-indigo-50 border-indigo-200">
          <p className="text-xs font-semibold text-indigo-700 mb-1">Formula de calculo</p>
          <code className="text-xs text-indigo-800 bg-indigo-100 px-3 py-2 rounded-lg block">
            PrecioFinal = PrecioBase x F_TipoCliente x F_Stock x F_Caducidad x F_Demanda
          </code>
        </div>

        {loading ? (
          <div className="card animate-pulse h-48" />
        ) : (
          Object.entries(grupos).map(([grupo, items]) => (
            <div key={grupo} className="card p-0 overflow-hidden">
              <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
                <h3 className="font-semibold text-gray-700 text-sm">
                  {grupo === "Tipo Cliente" ? "1️⃣" : grupo === "Stock" ? "2️⃣" : grupo === "Caducidad" ? "3️⃣" : "4️⃣"} {grupo}
                </h3>
              </div>
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Regla</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Descripcion</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Factor</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Efecto</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Estado</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Accion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map(r => {
                    const meta = TIPO_META[r.TipoRegla] || { icon: "⚙️" };
                    return (
                      <tr key={r.Id} className={`hover:bg-gray-50 ${!r.Activo ? "opacity-50" : ""}`}>
                        <td className="px-4 py-3 text-xs">
                          <span>{meta.icon} {r.TipoRegla}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{r.Descripcion}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-gray-800">
                          {parseFloat(r.FactorMultiplicador).toFixed(4)}
                        </td>
                        <td className={`px-4 py-3 text-right text-xs font-medium ${pctColor(r.FactorMultiplicador)}`}>
                          {pct(r.FactorMultiplicador)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`badge ${r.Activo ? "badge-green" : "badge-red"}`}>
                            {r.Activo ? "Activa" : "Inactiva"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => abrirEditar(r)}
                            className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Editar Regla de Precio" size="sm">
        <div className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <input value={form.Descripcion} onChange={e => setForm({...form, Descripcion: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Factor Multiplicador *</label>
            <input type="number" step="0.0001" min="0.01" max="5"
              value={form.FactorMultiplicador}
              onChange={e => setForm({...form, FactorMultiplicador: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            {form.FactorMultiplicador && (
              <p className={`text-xs mt-1 font-medium ${pctColor(parseFloat(form.FactorMultiplicador))}`}>
                Efecto: {pct(parseFloat(form.FactorMultiplicador))}
              </p>
            )}
            <p className="text-xs text-gray-400 mt-1">1.0 = sin cambio | 0.85 = -15% | 1.20 = +20%</p>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="activaRegla" checked={form.Activo}
              onChange={e => setForm({...form, Activo: e.target.checked})}
              className="w-4 h-4 text-blue-600 rounded"/>
            <label htmlFor="activaRegla" className="text-sm text-gray-700">Regla activa</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={guardar} disabled={saving} className="btn-primary flex-1">
              {saving ? "Guardando..." : "Guardar Cambios"}
            </button>
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancelar</button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
