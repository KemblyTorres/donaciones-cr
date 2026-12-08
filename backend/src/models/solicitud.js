const mongoose = require('mongoose');

// Define el esquema de las solicitudes.
const solicitudSchema = new mongoose.Schema({

    // Donación que solicita la organización.
    donacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donacion',
        required: true
    },

    // Organización que realiza la solicitud.
    organizacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organizacion',
        required: true
    },

    // Familia beneficiaria asignada.
    familiaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FamiliaBeneficiaria',
        default: null
    },

    // Usuario propietario de la donación.
    donanteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    // Mensaje opcional de la organización.
    mensaje: {
        type: String,
        trim: true,
        default: null
    },

    // Estado actual de la solicitud.
    estado: {
        type: String,
        required: true,
        enum: [
            'pendiente',
            'aceptada',
            'rechazada',
            'cancelada'
        ],
        default: 'pendiente'
    },

    // Motivo por el cual se rechaza la solicitud.
    motivoRechazo: {
        type: String,
        trim: true,
        default: null
    },

    // Fecha de creación de la solicitud.
    fechaSolicitud: {
        type: Date,
        required: true,
        default: Date.now
    },

    // Fecha en que el donante responde.
    fechaRespuesta: {
        type: Date,
        default: null
    }

}, {
    // Especifica la colección existente en MongoDB.
    collection: 'solicitudes',

    // Evita generar el campo adicional __v.
    versionKey: false
});

// Exporta el modelo para utilizarlo en los servicios.
module.exports = mongoose.model(
    'Solicitud',
    solicitudSchema
);