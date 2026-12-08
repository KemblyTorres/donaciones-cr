const express = require('express');

const historialEstadoController =
    require('../controllers/historialEstadoController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

const verificarUsuarioActivo =
    require('../middlewares/usuarioActivoMiddleware');

const verificarOrganizacion =
    require('../middlewares/organizacionVerificadaMiddleware');

const router = express.Router();

// Verifica la autenticación del usuario.
router.use(verificarToken);

// Comprueba que la cuenta se encuentre activa.
router.use(verificarUsuarioActivo);

// Permite el acceso a donantes y organizaciones.
router.use(verificarRol('donante', 'organizacion'));

// Comprueba la verificación de las organizaciones.
router.use((req, res, next) => {

    if (req.usuario.rol === 'organizacion') {

        return verificarOrganizacion(req, res, next);
    }

    next();
});

// Obtiene todos los registros autorizados.
router.get(
    '/',
    historialEstadoController.obtenerTodos
);

// Obtiene el último estado de una donación.
router.get(
    '/donacion/:donacionId/ultimo',
    historialEstadoController.obtenerUltimoEstado
);

// Obtiene el historial de una donación.
router.get(
    '/donacion/:donacionId',
    historialEstadoController.obtenerPorDonacion
);

// Obtiene el historial asociado a un usuario.
router.get(
    '/usuario/:usuarioId',
    historialEstadoController.obtenerPorUsuario
);

// Obtiene los registros según su estado.
router.get(
    '/estado/:estado',
    historialEstadoController.obtenerPorEstado
);

// Obtiene un registro por su identificador.
router.get(
    '/:id',
    historialEstadoController.obtenerPorId
);

module.exports = router;