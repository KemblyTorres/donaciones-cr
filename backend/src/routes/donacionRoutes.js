const express = require('express');
const router = express.Router();

const controlador = require('../controllers/donacionController');

// Rutas de donaciones
router.get('/donaciones', controlador.listar);

router.get('/donaciones/mis/:donanteId', controlador.misDonaciones);

router.get('/donaciones/:id', controlador.obtener);

router.post('/donaciones', controlador.crear);

router.put('/donaciones/:id', controlador.actualizar);

router.put('/donaciones/:id/cancelar', controlador.cancelar);

// Incorporar las rutas de campañas
router.use(require('./campanaRoutes'));

module.exports = router;