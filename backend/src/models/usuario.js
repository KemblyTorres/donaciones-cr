
const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },

    correo: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    passwordHash: {
        type: String,
        required: true
    },

    telefono: {
        type: String,
        default: null
    },

    rol: {
        type: String,
        required: true,
        enum: ['donante', 'organizacion', 'administrador']
    },

    organizacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organizacion',
        default: null
    },

    estadoCuenta: {
        type: String,
        required: true,
        enum: ['activo', 'bloqueado'],
        default: 'activo'
    },

    fechaRegistro: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Usuario', usuarioSchema);
