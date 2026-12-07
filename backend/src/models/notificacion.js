// src/models/notificacion.js
const mongoose = require('mongoose');

const NotificacionSchema = new mongoose.Schema({
  usuarioDestinoId: { type: mongoose.Schema.Types.ObjectId },
  tipo: { type: String },
  mensaje: { type: String },
  referenciaId: { type: mongoose.Schema.Types.ObjectId },
  leida: { type: Boolean, default: false },
  fechaEnvio: { type: Date, default: Date.now }
}, { collection: 'notificaciones' });

NotificacionSchema.index({ usuarioDestinoId: 1, leida: 1 });

module.exports = mongoose.model('notificacion', NotificacionSchema);