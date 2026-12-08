const express = require('express');
const router = express.Router();

const controlador = require('../controllers/campanaController');

// Rutas de campañas
router.get('/campanas', controlador.listar);

router.get('/campanas/:id', controlador.obtener);

router.post('/campanas', controlador.crear);

router.put('/campanas/:id/cerrar', controlador.cerrar);

router.get('/campanas/:id/donaciones', controlador.listarDonaciones);

router.post('/campanas/:id/donaciones', controlador.asociarDonacion);

module.exports = router;
