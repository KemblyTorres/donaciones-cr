
const mongoose = require('mongoose');

const organizacionSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true,
        trim: true
    },

    cedulaJuridica: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    descripcion: {
        type: String,
        default: null
    },

    provincia: {
        type: String,
        required: true
    },

    canton: {
        type: String,
        required: true
    },

    direccion: {
        type: String,
        default: null
    },

    representante: {
        nombre: {
            type: String,
            required: true
        },
        telefono: {
            type: String,
            required: true
        }
    },

    estadoVerificacion: {
        type: String,
        required: true,
        enum: ['pendiente', 'verificada', 'rechazada'],
        default: 'pendiente'
    },

    fechaRegistro: {
        type: Date,
        default: Date.now
    }

}, {
    collection: 'organizaciones'
});

module.exports = mongoose.model('Organizacion', organizacionSchema);
