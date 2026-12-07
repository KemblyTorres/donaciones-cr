// src/routes/comunicacionRoutes.js
const express = require('express');
const router = express.Router();
const notificacionController = require('../controllers/notificacionController');
const mensajeController = require('../controllers/mensajeController');
const valoracionController = require('../controllers/valoracionController');
const reporteController = require('../controllers/reporteController');

// Notificaciones
router.post('/notificaciones', notificacionController.crear);
router.get('/notificaciones', notificacionController.listar);
router.patch('/notificaciones/usuario/:usuarioId/leidas', notificacionController.marcarTodasLeidas);
router.get('/notificaciones/:id', notificacionController.obtener);
router.put('/notificaciones/:id', notificacionController.actualizar);
router.patch('/notificaciones/:id/leida', notificacionController.marcarLeida);
router.delete('/notificaciones/:id', notificacionController.eliminar);

// Mensajes
router.post('/mensajes', mensajeController.crear);
router.get('/mensajes', mensajeController.listarPorSolicitud);
router.patch('/mensajes/solicitud/:solicitudId/leidos', mensajeController.marcarLeidosSolicitud);
router.get('/mensajes/:id', mensajeController.obtener);
router.patch('/mensajes/:id/leido', mensajeController.marcarLeido);
router.delete('/mensajes/:id', mensajeController.eliminar);

// Valoraciones
router.post('/valoraciones', valoracionController.crear);
router.get('/valoraciones', valoracionController.listar);
router.get('/valoraciones/promedio/:evaluadoId', valoracionController.promedioUsuario);
router.get('/valoraciones/:id', valoracionController.obtener);
router.put('/valoraciones/:id', valoracionController.actualizar);
router.delete('/valoraciones/:id', valoracionController.eliminar);

// Reportes de administrador
router.get('/reportes/valoraciones/ranking', reporteController.rankingValoraciones);
router.get('/reportes/valoraciones/distribucion', reporteController.distribucionPuntuaciones);
router.get('/reportes/notificaciones/por-tipo', reporteController.notificacionesPorTipo);
router.get('/reportes/mensajes/actividad', reporteController.actividadMensajes);

module.exports = router;