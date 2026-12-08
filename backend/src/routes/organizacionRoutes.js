
const express = require('express');
const router = express.Router();

const organizacionController = require('../controllers/organizacionController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Registrar una organización
router.post(
    '/organizaciones',
    verificarToken,
    verificarRol('administrador'),
    organizacionController.crearOrganizacion
);

// Consultar todas las organizaciones
router.get(
    '/organizaciones',
    verificarToken,
    organizacionController.consultarOrganizaciones
);

// Consultar una organización por ID
router.get(
    '/organizaciones/:id',
    verificarToken,
    organizacionController.consultarOrganizacionPorId
);

// Verificar o rechazar una organización
router.put(
    '/organizaciones/:id/verificacion',
    verificarToken,
    verificarRol('administrador'),
    organizacionController.actualizarVerificacion
);

module.exports = router;
