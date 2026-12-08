const express = require('express');

const historialEstadoController = require(
    '../controllers/historialEstadoController'
);

const router = express.Router();

// Obtiene todos los registros históricos.
router.get(
    '/',
    historialEstadoController.obtenerTodos
);

// Obtiene el último cambio de estado de una donación.
router.get(
    '/donacion/:donacionId/ultimo',
    historialEstadoController.obtenerUltimoEstado
);

// Obtiene el historial de una donación.
router.get(
    '/donacion/:donacionId',
    historialEstadoController.obtenerPorDonacion
);

// Obtiene los cambios realizados por un usuario.
router.get(
    '/usuario/:usuarioId',
    historialEstadoController.obtenerPorUsuario
);

// Obtiene los registros según su estado nuevo.
router.get(
    '/estado/:estado',
    historialEstadoController.obtenerPorEstado
);

// Obtiene un registro histórico por su identificador.
router.get(
    '/:id',
    historialEstadoController.obtenerPorId
);

module.exports = router;