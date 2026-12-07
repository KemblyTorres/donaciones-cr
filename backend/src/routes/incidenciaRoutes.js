
const express = require('express');
const router = express.Router();

const incidenciaController = require('../controllers/incidenciaController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Registrar una incidencia (usuario autenticado)
router.post(
    '/incidencias',
    verificarToken,
    incidenciaController.crearIncidencia
);

// Consultar todas las incidencias (solo administrador)
router.get(
    '/incidencias',
    verificarToken,
    verificarRol('administrador'),
    incidenciaController.consultarIncidencias
);

// Consultar una incidencia por ID (solo administrador)
router.get(
    '/incidencias/:id',
    verificarToken,
    verificarRol('administrador'),
    incidenciaController.consultarIncidenciaPorId
);

// Atender una incidencia (solo administrador)
router.put(
    '/incidencias/:id',
    verificarToken,
    verificarRol('administrador'),
    incidenciaController.atenderIncidencia
);

module.exports = router;
