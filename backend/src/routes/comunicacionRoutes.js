// src/routes/comunicacionRoutes.js
const express = require('express');
const router = express.Router();
const notificacionController = require('../controllers/notificacionController');

// Notificaciones
router.post('/notificaciones', notificacionController.crear);
router.get('/notificaciones', notificacionController.listar);
router.patch('/notificaciones/usuario/:usuarioId/leidas', notificacionController.marcarTodasLeidas);
router.get('/notificaciones/:id', notificacionController.obtener);
router.put('/notificaciones/:id', notificacionController.actualizar);
router.patch('/notificaciones/:id/leida', notificacionController.marcarLeida);
router.delete('/notificaciones/:id', notificacionController.eliminar);

module.exports = router;