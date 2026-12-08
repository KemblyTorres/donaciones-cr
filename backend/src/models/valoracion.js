// src/models/valoracion.js
const mongoose = require('mongoose');

const ValoracionSchema = new mongoose.Schema({
  solicitudId: { type: mongoose.Schema.Types.ObjectId },
  evaluadorId: { type: mongoose.Schema.Types.ObjectId },
  evaluadoId: { type: mongoose.Schema.Types.ObjectId },
  puntuacion: { type: Number },
  comentario: { type: String },
  fecha: { type: Date, default: Date.now }
}, { collection: 'valoraciones' });

// Un evaluador solo puede valorar una vez cada solicitud
ValoracionSchema.index({ solicitudId: 1, evaluadorId: 1 }, { unique: true });
// Para los reportes de promedio por usuario evaluado
ValoracionSchema.index({ evaluadoId: 1 });

module.exports = mongoose.model('valoracion', ValoracionSchema);