// src/controllers/mensajeController.js
const mensajeService = require('../services/mensajeService');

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
    const mensaje = await mensajeService.crearMensaje(req.body);
    res.status(201).json(mensaje);
  } catch (err) {
    manejarError(res, err);
  }
};

const listarPorSolicitud = async (req, res) => {
  try {
    if (!req.query.solicitudId) {
      return res.status(400).json({ mensaje: 'Debe indicar el parámetro solicitudId' });
    }
    const mensajes = await mensajeService.obtenerMensajesPorSolicitud(req.query.solicitudId);
    res.json(mensajes);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtener = async (req, res) => {
  try {
    const mensaje = await mensajeService.obtenerMensaje(req.params.id);
    if (!mensaje) {
      return res.status(404).json({ mensaje: 'Mensaje no encontrado' });
    }
    res.json(mensaje);
  } catch (err) {
    manejarError(res, err);
  }
};

const marcarLeido = async (req, res) => {
  try {
    const mensaje = await mensajeService.marcarComoLeido(req.params.id);
    if (!mensaje) {
      return res.status(404).json({ mensaje: 'Mensaje no encontrado' });
    }
    res.json(mensaje);
  } catch (err) {
    manejarError(res, err);
  }
};

const marcarLeidosSolicitud = async (req, res) => {
  try {
    if (!req.query.usuarioId) {
      return res.status(400).json({ mensaje: 'Debe indicar el parámetro usuarioId' });
    }
    const resultado = await mensajeService.marcarLeidosDeSolicitud(
      req.params.solicitudId,
      req.query.usuarioId
    );
    res.json({
      mensaje: 'Mensajes marcados como leídos',
      modificados: resultado.modifiedCount
    });
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const mensaje = await mensajeService.eliminarMensaje(req.params.id);
    if (!mensaje) {
      return res.status(404).json({ mensaje: 'Mensaje no encontrado' });
    }
    res.json({ mensaje: 'Mensaje eliminado correctamente' });
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  crear,
  listarPorSolicitud,
  obtener,
  marcarLeido,
  marcarLeidosSolicitud,
  eliminar
};