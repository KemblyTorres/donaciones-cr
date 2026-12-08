const express = require('express');

const familiaBeneficiariaController = require(
    '../controllers/familiaBeneficiariaController'
);

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

const verificarUsuarioActivo = require(
    '../middlewares/usuarioActivoMiddleware'
);

const verificarOrganizacion = require(
    '../middlewares/organizacionVerificadaMiddleware'
);

const router = express.Router();

// Proteger todas las rutas del módulo.
router.use(verificarToken);
router.use(verificarUsuarioActivo);
router.use(verificarRol('organizacion'));
router.use(verificarOrganizacion);
// Consultar familias beneficiarias.
router.get(
    '/',
    familiaBeneficiariaController.obtenerTodas
);

router.get(
    '/organizacion/:organizacionId',
    familiaBeneficiariaController.obtenerPorOrganizacion
);

router.get(
    '/estado/:estado',
    familiaBeneficiariaController.obtenerPorEstado
);

router.get(
    '/provincia/:provincia',
    familiaBeneficiariaController.obtenerPorProvincia
);

router.get(
    '/:id',
    familiaBeneficiariaController.obtenerPorId
);

// Registrar una familia beneficiaria.
router.post(
    '/',
    familiaBeneficiariaController.crear
);

// Actualizar una familia beneficiaria.
router.put(
    '/:id',
    familiaBeneficiariaController.actualizar
);

// Desactivar una familia beneficiaria.
router.patch(
    '/:id/desactivar',
    familiaBeneficiariaController.desactivar
);

// Activar una familia beneficiaria.
router.patch(
    '/:id/activar',
    familiaBeneficiariaController.activar
);

module.exports = router;