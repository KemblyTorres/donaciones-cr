
const express = require('express');
const router = express.Router();

const categoriaController = require('../controllers/categoriaController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Crear categoría
router.post(
    '/categorias',
    verificarToken,
    verificarRol('administrador'),
    categoriaController.crearCategoria
);

// Consultar categorías
router.get(
    '/categorias',
    verificarToken,
    verificarRol('administrador'),
    categoriaController.consultarCategorias
);

// Editar categoría
router.put(
    '/categorias/:id',
    verificarToken,
    verificarRol('administrador'),
    categoriaController.editarCategoria
);

// Desactivar categoría
router.delete(
    '/categorias/:id',
    verificarToken,
    verificarRol('administrador'),
    categoriaController.desactivarCategoria
);

module.exports = router;
