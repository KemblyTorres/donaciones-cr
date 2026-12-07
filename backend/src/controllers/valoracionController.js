// src/controllers/valoracionController.js
const mongoose = require('mongoose');
const valoracionService = require('../services/valoracionService');

const manejarError = (res, err) => {
  // Error 121: el validator de MongoDB rechazó el documento
  if (err.code === 121) {
    return res.status(400).json({
      mensaje: 'Document failed validation: el documento no cumple las reglas del validator de MongoDB',
      detalles: err.errInfo ? err.errInfo.details : undefined
    });
  }
  // Error 11000: índice único (ya existe esa valoración)
  if (err.code === 11000) {
    return res.status(409).json({
      mensaje: 'Ya existe una valoración de este usuario para esta solicitud'
    });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({
      mensaje: 'Identificador o valor con formato inválido',
      detalle: err.message
    });
  }
  console.error(err);
  return res.status(500).json({ mensaje: 'Error interno del servidor' });
};

const crear = async (req, res) => {
  try {
    const valoracion = await valoracionService.crearValoracion(req.body);
    res.status(201).json(valoracion);
  } catch (err) {
    manejarError(res, err);
  }
};

const listar = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.solicitudId) filtro.solicitudId = req.query.solicitudId;
    if (req.query.evaluadorId) filtro.evaluadorId = req.query.evaluadorId;
    if (req.query.evaluadoId) filtro.evaluadoId = req.query.evaluadoId;

    const valoraciones = await valoracionService.obtenerValoraciones(filtro);
    res.json(valoraciones);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtener = async (req, res) => {
  try {
    const valoracion = await valoracionService.obtenerValoracion(req.params.id);
    if (!valoracion) {
      return res.status(404).json({ mensaje: 'Valoración no encontrada' });
    }
    res.json(valoracion);
  } catch (err) {
    manejarError(res, err);
  }
};

const actualizar = async (req, res) => {
  try {
    const valoracion = await valoracionService.actualizarValoracion(req.params.id, req.body);
    if (!valoracion) {
      return res.status(404).json({ mensaje: 'Valoración no encontrada' });
    }
    res.json(valoracion);
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const valoracion = await valoracionService.eliminarValoracion(req.params.id);
    if (!valoracion) {
      return res.status(404).json({ mensaje: 'Valoración no encontrada' });
    }
    res.json({ mensaje: 'Valoración eliminada correctamente' });
  } catch (err) {
    manejarError(res, err);
  }
};

const promedioUsuario = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.evaluadoId)) {
      return res.status(400).json({ mensaje: 'Identificador con formato inválido' });
    }
    const resultado = await valoracionService.promedioPorUsuario(req.params.evaluadoId);
    if (!resultado) {
      return res.status(404).json({ mensaje: 'Este usuario aún no tiene valoraciones' });
    }
    res.json(resultado);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  crear,
  listar,
  obtener,
  actualizar,
  eliminar,
  promedioUsuario
};