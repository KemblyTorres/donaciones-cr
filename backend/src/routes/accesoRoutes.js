
const express = require('express');
const router = express.Router();

const accesoController = require('../controllers/accesoController');

// Registrar usuario
router.post('/registro', accesoController.registrarUsuario);

module.exports = router;
