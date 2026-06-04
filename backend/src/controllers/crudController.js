// ============================================================
// Controller: Admin CRUD — Productos, Lotes, Usuarios, Reglas
// ============================================================
const bcrypt       = require('bcryptjs');
const { sql, getPool } = require('../config/database');

// ──────────────────────────────────────────────────────────────
// PRODUCTOS
// ──────────────────────────────────────────────────────────────
async function crearProducto(req, res) {
  const { SKU333, Nombre, Descripcion, PrecioBase, Categoria } = req.body;
  if (!SKU || !Nombre || !PrecioBase)
    return res.status(400).json({ success: false, error: 'SKU, Nombre y PrecioBase son requeridos' });
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('SKU',         sql.NVarChar(50),   SKU.trim().toUpperCase())
      .input('Nombre',      sql.NVarChar(200),  Nombre.trim())
      .input('Descripcion', sql.NVarChar(500),  Descripcion || null)
      .input('PrecioBase',  sql.Decimal(18,2),  parseFloat(PrecioBase))
      .input('Categoria',   sql.NVarChar(100),  Categoria || null)
      .execute('sp_CrearProducto');
    return res.status(201).json({ success: true, data: { id: r.recordset[0].Id } });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function editarProducto(req, res) {
  const { id } = req.params;
  const { SKU, Nombre, Descripcion, PrecioBase, Categoria } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id',          sql.Int,            parseInt(id))
      .input('SKU',         sql.NVarChar(50),   SKU.trim().toUpperCase())
      .input('Nombre',      sql.NVarChar(200),  Nombre.trim())
      .input('Descripcion', sql.NVarChar(500),  Descripcion || null)
      .input('PrecioBase',  sql.Decimal(18,2),  parseFloat(PrecioBase))
      .input('Categoria',   sql.NVarChar(100),  Categoria || null)
      .execute('sp_EditarProducto');
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function eliminarProducto(req, res) {
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(req.params.id))
      .execute('sp_EliminarProducto');
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

// ──────────────────────────────────────────────────────────────
// LOTES
// ──────────────────────────────────────────────────────────────
async function getLotes(req, res) {
  const { productoId } = req.query;
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('productoId', sql.Int, productoId ? parseInt(productoId) : null)
      .query(`
        SELECT
          l.Id, l.ProductoId, p.Nombre AS Producto, p.SKU,
          l.NumeroLote, l.Cantidad, l.CantidadReservada,
          l.Cantidad - l.CantidadReservada AS Disponible,
          l.FechaIngreso, l.FechaCaducidad, l.CostoUnitario, l.Activo,
          DATEDIFF(DAY, CAST(GETDATE() AS DATE), l.FechaCaducidad) AS DiasParaVencer
        FROM dbo.LotesInventario l
        INNER JOIN dbo.Productos p ON l.ProductoId = p.Id
        WHERE l.Activo = 1
          AND (@productoId IS NULL OR l.ProductoId = @productoId)
        ORDER BY l.FechaCaducidad ASC
      `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function crearLote(req, res) {
  const { ProductoId, NumeroLote, Cantidad, FechaCaducidad, CostoUnitario } = req.body;
  if (!ProductoId || !NumeroLote || !Cantidad || !FechaCaducidad || !CostoUnitario)
    return res.status(400).json({ success: false, error: 'Todos los campos son requeridos' });
  try {
    const pool = await getPool();
    const r = await pool.request()
      .input('ProductoId',     sql.Int,           parseInt(ProductoId))
      .input('NumeroLote',     sql.NVarChar(50),  NumeroLote.trim().toUpperCase())
      .input('Cantidad',       sql.Int,           parseInt(Cantidad))
      .input('FechaCaducidad', sql.Date,          new Date(FechaCaducidad))
      .input('CostoUnitario',  sql.Decimal(18,2), parseFloat(CostoUnitario))
      .execute('sp_CrearLote');
    return res.status(201).json({ success: true, data: { id: r.recordset[0].Id } });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function editarLote(req, res) {
  const { id } = req.params;
  const { Cantidad, FechaCaducidad, CostoUnitario } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id',             sql.Int,           parseInt(id))
      .input('Cantidad',       sql.Int,           parseInt(Cantidad))
      .input('FechaCaducidad', sql.Date,          new Date(FechaCaducidad))
      .input('CostoUnitario',  sql.Decimal(18,2), parseFloat(CostoUnitario))
      .execute('sp_EditarLote');
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function eliminarLote(req, res) {
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(req.params.id))
      .execute('sp_EliminarLote');
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

// ──────────────────────────────────────────────────────────────
// USUARIOS
// ──────────────────────────────────────────────────────────────
async function getUsuarios(req, res) {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT u.Id, u.Nombre, u.Email, u.TipoNegocio, u.Activo,
             u.FechaCreacion, r.NombreRol AS Rol, r.Id AS RolId
      FROM dbo.Usuarios u
      INNER JOIN dbo.Roles r ON u.RolId = r.Id
      ORDER BY u.FechaCreacion DESC
    `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function crearUsuario(req, res) {
  const { Nombre, Email, Password, RolId, TipoNegocio } = req.body;
  if (!Nombre || !Email || !Password || !RolId || !TipoNegocio)
    return res.status(400).json({ success: false, error: 'Todos los campos son requeridos' });
  try {
    const hash = await bcrypt.hash(Password, 10);
    const pool = await getPool();
    const r = await pool.request()
      .input('Nombre',       sql.NVarChar(100), Nombre.trim())
      .input('Email',        sql.NVarChar(150), Email.toLowerCase().trim())
      .input('PasswordHash', sql.NVarChar(255), hash)
      .input('RolId',        sql.Int,           parseInt(RolId))
      .input('TipoNegocio',  sql.NVarChar(10),  TipoNegocio)
      .execute('sp_CrearUsuario');
    return res.status(201).json({ success: true, data: { id: r.recordset[0].Id } });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

async function editarUsuario(req, res) {
  const { id } = req.params;
  const { Nombre, Email, RolId, TipoNegocio, Activo, Password } = req.body;
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id',          sql.Int,           parseInt(id))
      .input('Nombre',      sql.NVarChar(100), Nombre.trim())
      .input('Email',       sql.NVarChar(150), Email.toLowerCase().trim())
      .input('RolId',       sql.Int,           parseInt(RolId))
      .input('TipoNegocio', sql.NVarChar(10),  TipoNegocio)
      .input('Activo',      sql.Bit,           Activo ? 1 : 0)
      .execute('sp_EditarUsuario');

    if (Password) {
      const hash = await bcrypt.hash(Password, 10);
      await pool.request()
        .input('Id',           sql.Int,           parseInt(id))
        .input('PasswordHash', sql.NVarChar(255), hash)
        .execute('sp_CambiarPassword');
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

// ──────────────────────────────────────────────────────────────
// REGLAS DE PRECIOS
// ──────────────────────────────────────────────────────────────
async function getReglas(req, res) {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT Id, Descripcion, TipoRegla, FactorMultiplicador, Condicion, Prioridad, Activo
      FROM dbo.ReglasPrecios ORDER BY Prioridad, Id
    `);
    return res.json({ success: true, data: r.recordset });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

async function editarRegla(req, res) {
  const { id } = req.params;
  const { Descripcion, FactorMultiplicador, Activo } = req.body;
  if (!FactorMultiplicador)
    return res.status(400).json({ success: false, error: 'FactorMultiplicador es requerido' });
  try {
    const pool = await getPool();
    await pool.request()
      .input('Id',                  sql.Int,           parseInt(id))
      .input('Descripcion',         sql.NVarChar(200), Descripcion)
      .input('FactorMultiplicador', sql.Decimal(10,4), parseFloat(FactorMultiplicador))
      .input('Activo',              sql.Bit,           Activo ? 1 : 0)
      .execute('sp_EditarRegla');
    return res.json({ success: true });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
}

module.exports = {
  crearProducto, editarProducto, eliminarProducto,
  getLotes, crearLote, editarLote, eliminarLote,
  getUsuarios, crearUsuario, editarUsuario,
  getReglas, editarRegla,
};
