// ============================================================
// Rutas: Carrito — solo clientes (rol Usuario)
// ============================================================
const express = require('express');
const router  = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
  obtenerCarrito, agregarAlCarrito, eliminarDelCarrito,
  vaciarCarrito, confirmarCarrito, historialCompras,
} = require('../controllers/carritoController');

const cliente = [authMiddleware, requireRole('Usuario')];

router.get   ('/',              ...cliente, obtenerCarrito);
router.post  ('/agregar',       ...cliente, agregarAlCarrito);
router.delete('/item/:productoId', ...cliente, eliminarDelCarrito);
router.delete('/',              ...cliente, vaciarCarrito);
router.post  ('/confirmar',     ...cliente, confirmarCarrito);
router.get   ('/historial',     ...cliente, historialCompras);

module.exports = router;
