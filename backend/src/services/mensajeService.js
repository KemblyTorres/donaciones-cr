// src/services/mensajeService.js
const Mensaje = require('../models/mensaje');

const crearMensaje = async (datos) => {
  const mensaje = new Mensaje(datos);
  return await mensaje.save();
};

const obtenerMensajesPorSolicitud = async (solicitudId) => {
  return await Mensaje.find({ solicitudId }).sort({ fechaEnvio: 1 });
};

const obtenerMensaje = async (id) => {
  return await Mensaje.findById(id);
};

const marcarComoLeido = async (id) => {
  return await Mensaje.findByIdAndUpdate(id, { leido: true }, { returnDocument: 'after' });
};

// Marca como leídos los mensajes de una conversación que NO envió el usuario
const marcarLeidosDeSolicitud = async (solicitudId, usuarioId) => {
  return await Mensaje.updateMany(
    { solicitudId, remitenteId: { $ne: usuarioId }, leido: false },
    { leido: true }
  );
};

const eliminarMensaje = async (id) => {
  return await Mensaje.findByIdAndDelete(id);
};

module.exports = {
  crearMensaje,
  obtenerMensajesPorSolicitud,
  obtenerMensaje,
  marcarComoLeido,
  marcarLeidosDeSolicitud,
  eliminarMensaje
};