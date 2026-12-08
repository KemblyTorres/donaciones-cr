// src/controllers/reporteController.js
const mongoose = require('mongoose');
const reporteService = require('../services/reporteService');

// Lee un número positivo de la URL; si no viene o es inválido, usa el valor por defecto
const leerNumero = (valor, porDefecto) => {
  const n = Number(valor);
  if (valor === undefined || valor === '' || !Number.isFinite(n) || n < 1) {
    return porDefecto;
  }
  return Math.floor(n);
};

const manejarError = (res, err) => {
  console.error(err);
  return res.status(500).json({ mensaje: 'Error interno del servidor' });
};

const rankingValoraciones = async (req, res) => {
  try {
    const minimo = leerNumero(req.query.minimo, 1);
    const resultado = await reporteService.rankingValoraciones(minimo);
    if (resultado.length === 0) {
      return res.status(404).json({ mensaje: 'No hay usuarios que cumplan con los criterios' });
    }
    res.json(resultado);
  } catch (err) {
    manejarError(res, err);
  }
};

const distribucionPuntuaciones = async (req, res) => {
  try {
    const resultado = await reporteService.distribucionPuntuaciones();
    if (resultado.length === 0) {
      return res.status(404).json({ mensaje: 'Aún no hay valoraciones registradas' });
    }
    res.json(resultado);
  } catch (err) {
    manejarError(res, err);
  }
};

const notificacionesPorTipo = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.usuarioDestinoId) {
      if (!mongoose.isValidObjectId(req.query.usuarioDestinoId)) {
        return res.status(400).json({ mensaje: 'usuarioDestinoId con formato inválido' });
      }
      filtro.usuarioDestinoId = new mongoose.Types.ObjectId(req.query.usuarioDestinoId);
    }
    if (req.query.leida !== undefined) {
      filtro.leida = req.query.leida === 'true';
    }
    const resultado = await reporteService.notificacionesPorTipo(filtro);
    if (resultado.length === 0) {
      return res.status(404).json({ mensaje: 'No hay notificaciones para los criterios indicados' });
    }
    res.json(resultado);
  } catch (err) {
    manejarError(res, err);
  }
};

const actividadMensajes = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.leido !== undefined) {
      filtro.leido = req.query.leido === 'true';
    }
    const resultado = await reporteService.actividadMensajes(filtro);
    if (resultado.length === 0) {
      return res.status(404).json({ mensaje: 'No hay mensajes para los criterios indicados' });
    }
    res.json(resultado);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  rankingValoraciones,
  distribucionPuntuaciones,
  notificacionesPorTipo,
  actividadMensajes
};