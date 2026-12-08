// src/controllers/notificacionController.js
const notificacionService = require('../services/notificacionService');

const manejarError = (res, err) => {
  // Error 121: el validator de MongoDB rechazó el documento
  if (err.code === 121) {
    return res.status(400).json({
      mensaje: 'Document failed validation: el documento no cumple las reglas del validator de MongoDB',
      detalles: err.errInfo ? err.errInfo.details : undefined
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
    const notificacion = await notificacionService.crearNotificacion(req.body);
    res.status(201).json(notificacion);
  } catch (err) {
    manejarError(res, err);
  }
};

const listar = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.usuarioDestinoId) filtro.usuarioDestinoId = req.query.usuarioDestinoId;
    if (req.query.tipo) filtro.tipo = req.query.tipo;
    if (req.query.leida !== undefined) filtro.leida = req.query.leida === 'true';

    const notificaciones = await notificacionService.obtenerNotificaciones(filtro);
    res.json(notificaciones);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtener = async (req, res) => {
  try {
    const notificacion = await notificacionService.obtenerNotificacion(req.params.id);
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    }
    res.json(notificacion);
  } catch (err) {
    manejarError(res, err);
  }
};

const actualizar = async (req, res) => {
  try {
    const notificacion = await notificacionService.actualizarNotificacion(req.params.id, req.body);
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    }
    res.json(notificacion);
  } catch (err) {
    manejarError(res, err);
  }
};

const marcarLeida = async (req, res) => {
  try {
    const notificacion = await notificacionService.marcarComoLeida(req.params.id);
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    }
    res.json(notificacion);
  } catch (err) {
    manejarError(res, err);
  }
};

const marcarTodasLeidas = async (req, res) => {
  try {
    const resultado = await notificacionService.marcarTodasComoLeidas(req.params.usuarioId);
    res.json({
      mensaje: 'Notificaciones marcadas como leídas',
      modificadas: resultado.modifiedCount
    });
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const notificacion = await notificacionService.eliminarNotificacion(req.params.id);
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    }
    res.json({ mensaje: 'Notificación eliminada correctamente' });
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  crear,
  listar,
  obtener,
  actualizar,
  marcarLeida,
  marcarTodasLeidas,
  eliminar
};