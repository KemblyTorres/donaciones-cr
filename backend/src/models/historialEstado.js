const mongoose = require('mongoose');

// Define el esquema del historial de estados.
const historialEstadoSchema = new mongoose.Schema({

    // Donación relacionada con el cambio de estado.
    donacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donacion',
        required: true
    },

    // Estado de la donación antes del cambio.
    estadoAnterior: {
        type: String,
        enum: [
            'disponible',
            'solicitada',
            'aceptada',
            'en_entrega',
            'entregada',
            'cancelada',
            null
        ],
        default: null
    },

    // Nuevo estado de la donación.
    estadoNuevo: {
        type: String,
        required: true,
        enum: [
            'disponible',
            'solicitada',
            'aceptada',
            'en_entrega',
            'entregada',
            'cancelada'
        ]
    },

    // Usuario responsable del cambio de estado.
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    // Comentario opcional sobre el cambio realizado.
    observacion: {
        type: String,
        trim: true,
        default: null
    },

    // Fecha y hora del cambio de estado.
    fechaCambio: {
        type: Date,
        required: true,
        default: Date.now
    }

}, {
    // Especifica la colección existente en MongoDB.
    collection: 'historial_estados',

    // Evita generar el campo adicional __v.
    versionKey: false
});

// Exporta el modelo para utilizarlo en los servicios.
module.exports = mongoose.model(
    'HistorialEstado',
    historialEstadoSchema
);