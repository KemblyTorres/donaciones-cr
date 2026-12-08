const express = require('express');

const solicitudController = require(
    '../controllers/solicitudController'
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
router.use(verificarRol('donante', 'organizacion'));

// Verificar la organización cuando corresponda.
router.use((req, res, next) => {

    if (req.usuario.rol === 'organizacion') {

        return verificarOrganizacion(req, res, next);
    }

    next();
});

// Consultar solicitudes.
router.get(
    '/',
    solicitudController.obtenerTodas
);

router.get(
    '/organizacion/:organizacionId',
    verificarRol('organizacion'),
    solicitudController.obtenerPorOrganizacion
);

router.get(
    '/donante/:donanteId',
    verificarRol('donante'),
    solicitudController.obtenerPorDonante
);

router.get(
    '/donacion/:donacionId',
    solicitudController.obtenerPorDonacion
);

router.get(
    '/familia/:familiaId',
    verificarRol('organizacion'),
    solicitudController.obtenerPorFamilia
);

router.get(
    '/estado/:estado',
    solicitudController.obtenerPorEstado
);

router.get(
    '/:id',
    solicitudController.obtenerPorId
);

// Registrar una solicitud.
router.post(
    '/',
    verificarRol('organizacion'),
    solicitudController.crear
);

// Aceptar una solicitud.
router.patch(
    '/:id/aceptar',
    verificarRol('donante'),
    solicitudController.aceptar
);

// Rechazar una solicitud.
router.patch(
    '/:id/rechazar',
    verificarRol('donante'),
    solicitudController.rechazar
);

// Cancelar una solicitud.
router.patch(
    '/:id/cancelar',
    verificarRol('organizacion'),
    solicitudController.cancelar
);

// Iniciar el proceso de entrega.
router.patch(
    '/:id/iniciar-entrega',
    verificarRol('donante'),
    solicitudController.iniciarEntrega
);

// Confirmar la entrega de una donación.
router.patch(
    '/:id/confirmar-entrega',
    verificarRol('organizacion'),
    solicitudController.confirmarEntrega
);

module.exports = router;