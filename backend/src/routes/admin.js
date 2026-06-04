// ============================================================
// Rutas CRUD — Admin
// ============================================================
const express = require('express');
const router  = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
  crearProducto, editarProducto, eliminarProducto,
  getLotes, crearLote, editarLote, eliminarLote,
  getUsuarios, crearUsuario, editarUsuario,
  getReglas, editarRegla,
} = require('../controllers/crudController');

const admin = [authMiddleware, requireRole('Admin')];

// Productos
router.post  ('/productos',        ...admin, crearProducto);
router.put   ('/productos/:id',    ...admin, editarProducto);
router.delete('/productos/:id',    ...admin, eliminarProducto);

// Lotes
router.get   ('/lotes',            ...admin, getLotes);
router.post  ('/lotes',            ...admin, crearLote);
router.put   ('/lotes/:id',        ...admin, editarLote);
router.delete('/lotes/:id',        ...admin, eliminarLote);

// Usuarios
router.get   ('/usuarios',         ...admin, getUsuarios);
router.post  ('/usuarios',         ...admin, crearUsuario);
router.put   ('/usuarios/:id',     ...admin, editarUsuario);

// Reglas de precios
router.get   ('/reglas',           ...admin, getReglas);
router.put   ('/reglas/:id',       ...admin, editarRegla);

module.exports = router;
