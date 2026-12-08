// src/services/notificacionService.js
const Notificacion = require('../models/notificacion');

const crearNotificacion = async (datos) => {
  const notificacion = new Notificacion(datos);
  return await notificacion.save();
};

const obtenerNotificaciones = async (filtro = {}) => {
  return await Notificacion.find(filtro).sort({ fechaEnvio: -1 });
};

const obtenerNotificacion = async (id) => {
  return await Notificacion.findById(id);
};

const actualizarNotificacion = async (id, datos) => {
  return await Notificacion.findByIdAndUpdate(id, datos, { returnDocument: 'after' });
};

const marcarComoLeida = async (id) => {
  return await Notificacion.findByIdAndUpdate(id, { leida: true }, { returnDocument: 'after' });
};

const marcarTodasComoLeidas = async (usuarioId) => {
  return await Notificacion.updateMany(
    { usuarioDestinoId: usuarioId, leida: false },
    { leida: true }
  );
};

const eliminarNotificacion = async (id) => {
  return await Notificacion.findByIdAndDelete(id);
};

module.exports = {
  crearNotificacion,
  obtenerNotificaciones,
  obtenerNotificacion,
  actualizarNotificacion,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion
};