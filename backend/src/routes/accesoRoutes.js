
const express = require('express');
const router = express.Router();

const accesoController = require('../controllers/accesoController');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/authMiddleware');

// Registrar usuario
router.post('/registro', accesoController.registrarUsuario);

// Registrar organización
router.post('/registro-organizacion', accesoController.registrarOrganizacion);

// Iniciar sesión
router.post('/login', accesoController.iniciarSesion);

// Ruta protegida para consultar el perfil
router.get('/perfil', verificarToken, (req, res) => {
    return res.status(200).json({
        mensaje: 'Acceso autorizado',
        usuario: req.usuario
    });
});

// Ruta exclusiva para administradores
router.get(
    '/administracion',
    verificarToken,
    verificarRol('administrador'),
    (req, res) => {
        return res.status(200).json({
            mensaje: 'Bienvenido al panel de administración',
            usuario: req.usuario
        });
    }
);

// Consultar usuarios (solo administrador)
router.get(
    '/usuarios',
    verificarToken,
    verificarRol('administrador'),
    accesoController.consultarUsuarios
);


// Bloquear o activar usuarios (solo administrador)
router.put(
    '/usuarios/:id/estado',
    verificarToken,
    verificarRol('administrador'),
    accesoController.actualizarEstadoUsuario
);


module.exports = router;
