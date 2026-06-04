import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import MainLayout from "../../components/layout/MainLayout";
import Modal from "../../components/ui/Modal";

const EMPTY = { Nombre: "", Email: "", Password: "", RolId: "2", TipoNegocio: "B2C", Activo: true };

export default function AdminUsuariosCRUD() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);
  const [form,     setForm]     = useState(EMPTY);
  const [editId,   setEditId]   = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");

  const cargar = () => {
    setLoading(true);
    api.get("/admin/usuarios").then(r => setUsuarios(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  function abrirCrear() { setForm(EMPTY); setEditId(null); setError(""); setModal(true); }
  function abrirEditar(u) {
    setForm({ Nombre: u.Nombre, Email: u.Email, Password: "", RolId: String(u.RolId), TipoNegocio: u.TipoNegocio, Activo: u.Activo });
    setEditId(u.Id);
    setError("");
    setModal(true);
  }

  async function guardar() {
    if (!form.Nombre || !form.Email) return setError("Nombre y Email son requeridos");
    if (!editId && !form.Password)   return setError("La contrasena es requerida para nuevos usuarios");
    setSaving(true); setError("");
    try {
      if (editId) await api.put(`/admin/usuarios/${editId}`, form);
      else        await api.post("/admin/usuarios", form);
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.response?.data?.error || "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  const tipoBadge = { VIP: "badge-yellow", B2B: "badge-blue", B2C: "badge-green" };
  const rolBadge  = { Admin: "badge-purple", Usuario: "badge-green" };

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">👥 Usuarios</h1>
            <p className="text-sm text-gray-500">Gestionar cuentas y permisos</p>
          </div>
          <button onClick={abrirCrear} className="btn-primary">+ Nuevo Usuario</button>
        </div>

        <div className="card p-0 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Email</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Rol</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Tipo</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Creado</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(4)].map((_,i) => <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-4 bg-gray-100 animate-pulse rounded"/></td></tr>)
              ) : usuarios.map(u => (
                <tr key={u.Id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{u.Nombre}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{u.Email}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`badge ${rolBadge[u.Rol] || "badge-green"}`}>{u.Rol}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`badge ${tipoBadge[u.TipoNegocio] || "badge-green"}`}>{u.TipoNegocio}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`badge ${u.Activo ? "badge-green" : "badge-red"}`}>
                      {u.Activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(u.FechaCreacion).toLocaleDateString("es-EC")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => abrirEditar(u)}
                      className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && usuarios.length === 0 && (
            <div className="text-center py-12 text-gray-400">No hay usuarios</div>
          )}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? "Editar Usuario" : "Nuevo Usuario"}>
        <div className="space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
            <input value={form.Nombre} onChange={e => setForm({...form, Nombre: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Juan Perez"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" value={form.Email} onChange={e => setForm({...form, Email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="usuario@ejemplo.com"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {editId ? "Nueva contrasena (dejar vacio para no cambiar)" : "Contrasena *"}
            </label>
            <input type="password" value={form.Password} onChange={e => setForm({...form, Password: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rol *</label>
              <select value={form.RolId} onChange={e => setForm({...form, RolId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="1">Admin</option>
                <option value="2">Usuario</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Negocio *</label>
              <select value={form.TipoNegocio} onChange={e => setForm({...form, TipoNegocio: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="B2C">B2C — Consumidor Final</option>
                <option value="B2B">B2B — Distribuidor</option>
                <option value="VIP">VIP — Corporativo</option>
              </select>
            </div>
          </div>
          {editId && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="activo" checked={form.Activo}
                onChange={e => setForm({...form, Activo: e.target.checked})}
                className="w-4 h-4 text-blue-600 rounded"/>
              <label htmlFor="activo" className="text-sm text-gray-700">Usuario activo</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button onClick={guardar} disabled={saving} className="btn-primary flex-1">
              {saving ? "Guardando..." : editId ? "Guardar Cambios" : "Crear Usuario"}
            </button>
            <button onClick={() => setModal(false)} className="btn-secondary flex-1">Cancelar</button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
