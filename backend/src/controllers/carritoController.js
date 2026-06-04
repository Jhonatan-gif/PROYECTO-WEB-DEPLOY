// ============================================================
// Controller: Carrito de Compras
// ============================================================
const { sql, getPool } = require('../config/database');

async function obtenerCarrito(req, res) {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('UsuarioId', sql.Int, req.user.id)
      .execute('sp_ObtenerCarrito');

    const items = r.recordset.filter(row => row.itemId !== null);
    const total = items.reduce((s, i) => s + i.Subtotal, 0);

    return res.json({ success: true, data: { items, total: parseFloat(total.toFixed(2)) } });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function agregarAlCarrito(req, res) {
  const { productoId, cantidad } = req.body;
  if (!productoId || !cantidad || cantidad < 1)
    return res.status(400).json({ success: false, error: 'productoId y cantidad >= 1 requeridos' });
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('UsuarioId',  sql.Int, req.user.id)
      .input('ProductoId', sql.Int, parseInt(productoId))
      .input('Cantidad',   sql.Int, parseInt(cantidad))
      .execute('sp_AgregarAlCarrito');
    return res.json({ success: true, data: r.recordset[0] });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function eliminarDelCarrito(req, res) {
  try {
    const pool = await getPool();
    await pool.request()
      .input('UsuarioId',  sql.Int, req.user.id)
      .input('ProductoId', sql.Int, parseInt(req.params.productoId))
      .execute('sp_EliminarDelCarrito');
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function vaciarCarrito(req, res) {
  try {
    const pool = await getPool();
    await pool.request()
      .input('UsuarioId', sql.Int, req.user.id)
      .execute('sp_VaciarCarrito');
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function confirmarCarrito(req, res) {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('UsuarioId', sql.Int, req.user.id)
      .execute('sp_ConfirmarCarrito');
    return res.json({ success: true, data: r.recordset[0] });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function historialCompras(req, res) {
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('UsuarioId', sql.Int, req.user.id)
      .execute('sp_HistorialCompras');

    // Agrupar por fecha de venta (misma transacción = mismo segundo)
    const compras = {};
    r.recordset.forEach(row => {
      const fecha = new Date(row.FechaVenta).toISOString();
      const key   = fecha.substring(0, 19);
      if (!compras[key]) compras[key] = { fecha: row.FechaVenta, items: [], total: 0 };
      compras[key].items.push(row);
      compras[key].total += row.Subtotal;
    });

    return res.json({
      success: true,
      data: Object.values(compras).map(c => ({
        ...c,
        total: parseFloat(c.total.toFixed(2)),
      })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  obtenerCarrito, agregarAlCarrito, eliminarDelCarrito,
  vaciarCarrito, confirmarCarrito, historialCompras,
};
