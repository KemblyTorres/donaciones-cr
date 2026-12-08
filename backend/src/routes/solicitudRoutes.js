const express = require('express');

const solicitudController = require(
    '../controllers/solicitudController'
);

const router = express.Router();

// Obtiene todas las solicitudes.
router.get(
    '/',
    solicitudController.obtenerTodas
);

// Obtiene las solicitudes de una organización.
router.get(
    '/organizacion/:organizacionId',
    solicitudController.obtenerPorOrganizacion
);

// Obtiene las solicitudes asociadas a un donante.
router.get(
    '/donante/:donanteId',
    solicitudController.obtenerPorDonante
);

// Obtiene las solicitudes asociadas a una donación.
router.get(
    '/donacion/:donacionId',
    solicitudController.obtenerPorDonacion
);

// Obtiene las solicitudes de una familia beneficiaria.
router.get(
    '/familia/:familiaId',
    solicitudController.obtenerPorFamilia
);

// Obtiene las solicitudes según su estado.
router.get(
    '/estado/:estado',
    solicitudController.obtenerPorEstado
);

// Obtiene una solicitud por su identificador.
router.get(
    '/:id',
    solicitudController.obtenerPorId
);

// Registra una nueva solicitud.
router.post(
    '/',
    solicitudController.crear
);

// Acepta una solicitud.
router.patch(
    '/:id/aceptar',
    solicitudController.aceptar
);

// Rechaza una solicitud.
router.patch(
    '/:id/rechazar',
    solicitudController.rechazar
);

// Cancela una solicitud.
router.patch(
    '/:id/cancelar',
    solicitudController.cancelar
);

// Inicia el proceso de entrega.
router.patch(
    '/:id/iniciar-entrega',
    solicitudController.iniciarEntrega
);

// Confirma la recepción de una donación.
router.patch(
    '/:id/confirmar-entrega',
    solicitudController.confirmarEntrega
);

module.exports = router;