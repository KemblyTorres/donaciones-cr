// src/models/mensaje.js
const mongoose = require('mongoose');

const MensajeSchema = new mongoose.Schema({
  solicitudId: { type: mongoose.Schema.Types.ObjectId },
  remitenteId: { type: mongoose.Schema.Types.ObjectId },
  contenido: { type: String },
  leido: { type: Boolean, default: false },
  fechaEnvio: { type: Date, default: Date.now }
}, { collection: 'mensajes' });

MensajeSchema.index({ solicitudId: 1, fechaEnvio: 1 });

module.exports = mongoose.model('mensaje', MensajeSchema);