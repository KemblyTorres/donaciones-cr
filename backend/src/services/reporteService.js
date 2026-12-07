// src/services/reporteService.js
const Valoracion = require('../models/valoracion');
const Notificacion = require('../models/notificacion');
const Mensaje = require('../models/mensaje');

// Reporte 1: ranking de usuarios mejor valorados
const rankingValoraciones = async (minimo) => {
  return await Valoracion.aggregate([
    {
      $group: {
        _id: '$evaluadoId',
        promedio: { $avg: '$puntuacion' },
        total: { $sum: 1 }
      }
    },
    { $match: { total: { $gte: minimo } } },
    { $sort: { promedio: -1, total: -1 } },
    { $project: { _id: 0, evaluadoId: '$_id', promedio: 1, total: 1 } }
  ]);
};

// Reporte 2: cuántas valoraciones hay de cada puntuación
const distribucionPuntuaciones = async () => {
  return await Valoracion.aggregate([
    { $group: { _id: '$puntuacion', cantidad: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, puntuacion: '$_id', cantidad: 1 } }
  ]);
};

// Reporte 3: notificaciones por tipo (se puede filtrar por usuario y por leída)
const notificacionesPorTipo = async (filtro) => {
  return await Notificacion.aggregate([
    { $match: filtro },
    { $group: { _id: '$tipo', total: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, tipo: '$_id', total: 1 } }
  ]);
};

// Reporte 4: mensajes por solicitud (se puede filtrar por leído)
const actividadMensajes = async (filtro) => {
  return await Mensaje.aggregate([
    { $match: filtro },
    { $group: { _id: '$solicitudId', totalMensajes: { $sum: 1 } } },
    { $sort: { totalMensajes: -1 } },
    { $project: { _id: 0, solicitudId: '$_id', totalMensajes: 1 } }
  ]);
};

module.exports = {
  rankingValoraciones,
  distribucionPuntuaciones,
  notificacionesPorTipo,
  actividadMensajes
};