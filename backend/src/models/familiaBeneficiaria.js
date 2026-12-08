const mongoose = require('mongoose');

// Define el esquema de las familias beneficiarias.
const familiaBeneficiariaSchema = new mongoose.Schema({

    // Organización responsable de la familia.
    organizacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organizacion',
        required: true
    },

    // Nombre del responsable del hogar.
    nombreResponsable: {
        type: String,
        required: true,
        trim: true
    },

    // Identificación del responsable.
    identificacionResponsable: {
        type: String,
        required: true,
        trim: true
    },

    // Teléfono de contacto opcional.
    telefono: {
        type: String,
        default: null,
        trim: true
    },

    // Provincia donde reside la familia.
    provincia: {
        type: String,
        required: true,
        enum: [
            'San José',
            'Alajuela',
            'Cartago',
            'Heredia',
            'Guanacaste',
            'Puntarenas',
            'Limón'
        ]
    },

    // Cantón donde reside la familia.
    canton: {
        type: String,
        required: true,
        trim: true
    },

    // Cantidad de integrantes del hogar.
    cantidadIntegrantes: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: 'La cantidad de integrantes debe ser un número entero'
        }
    },

    // Describe la situación de vulnerabilidad.
    condicionVulnerabilidad: {
        type: String,
        required: true,
        trim: true
    },

    // Estado actual de la familia.
    estado: {
        type: String,
        required: true,
        enum: ['activa', 'inactiva'],
        default: 'activa'
    },

    // Fecha de registro de la familia.
    fechaRegistro: {
        type: Date,
        required: true,
        default: Date.now
    }

}, {
    // Especifica la colección existente en MongoDB.
    collection: 'familias_beneficiarias',

    // Evita generar el campo adicional __v.
    versionKey: false
});

// Exporta el modelo para utilizarlo en los servicios.
module.exports = mongoose.model(
    'FamiliaBeneficiaria',
    familiaBeneficiariaSchema
);