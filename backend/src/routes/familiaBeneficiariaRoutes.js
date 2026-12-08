const express = require('express');

const familiaBeneficiariaController = require(
    '../controllers/familiaBeneficiariaController'
);

const router = express.Router();

// Obtiene todas las familias beneficiarias.
router.get(
    '/',
    familiaBeneficiariaController.obtenerTodas
);

// Obtiene las familias de una organización.
router.get(
    '/organizacion/:organizacionId',
    familiaBeneficiariaController.obtenerPorOrganizacion
);

// Obtiene las familias según su estado.
router.get(
    '/estado/:estado',
    familiaBeneficiariaController.obtenerPorEstado
);

// Obtiene las familias según su provincia.
router.get(
    '/provincia/:provincia',
    familiaBeneficiariaController.obtenerPorProvincia
);

// Obtiene una familia por su identificador.
router.get(
    '/:id',
    familiaBeneficiariaController.obtenerPorId
);

// Registra una nueva familia beneficiaria.
router.post(
    '/',
    familiaBeneficiariaController.crear
);

// Actualiza una familia beneficiaria.
router.put(
    '/:id',
    familiaBeneficiariaController.actualizar
);

// Desactiva una familia beneficiaria.
router.patch(
    '/:id/desactivar',
    familiaBeneficiariaController.desactivar
);

// Activa una familia beneficiaria.
router.patch(
    '/:id/activar',
    familiaBeneficiariaController.activar
);

module.exports = router;
