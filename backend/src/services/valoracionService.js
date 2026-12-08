// src/services/valoracionService.js
const mongoose = require('mongoose');
const Valoracion = require('../models/valoracion');

const crearValoracion = async (datos) => {
  const valoracion = new Valoracion(datos);
  return await valoracion.save();
};

const obtenerValoraciones = async (filtro = {}) => {
  return await Valoracion.find(filtro).sort({ fecha: -1 });
};

const obtenerValoracion = async (id) => {
  return await Valoracion.findById(id);
};

const actualizarValoracion = async (id, datos) => {
  return await Valoracion.findByIdAndUpdate(id, datos, { returnDocument: 'after' });
};

const eliminarValoracion = async (id) => {
  return await Valoracion.findByIdAndDelete(id);
};

// Promedio y cantidad de valoraciones que ha recibido un usuario
const promedioPorUsuario = async (evaluadoId) => {
  const resultado = await Valoracion.aggregate([
    { $match: { evaluadoId: new mongoose.Types.ObjectId(evaluadoId) } },
    {
      $group: {
        _id: '$evaluadoId',
        promedio: { $avg: '$puntuacion' },
        total: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        evaluadoId: '$_id',
        promedio: { $round: ['$promedio', 2] },
        total: 1
      }
    }
  ]);
  return resultado[0] || null;
};

module.exports = {
  crearValoracion,
  obtenerValoraciones,
  obtenerValoracion,
  actualizarValoracion,
  eliminarValoracion,
  promedioPorUsuario
};