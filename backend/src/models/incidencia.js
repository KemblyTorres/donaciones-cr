
const mongoose = require('mongoose');

const incidenciaSchema = new mongoose.Schema({

    reportadoPorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    donacionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donacion',
        default: null
    },

    tipo: {
        type: String,
        required: true,
        enum: [
            'publicacion_inapropiada',
            'no_entrega',
            'datos_falsos',
            'otro'
        ]
    },

    descripcion: {
        type: String,
        required: true
    },

    estado: {
        type: String,
        required: true,
        enum: ['abierta', 'en_proceso', 'resuelta'],
        default: 'abierta'
    },

    respuestaAdmin: {
        type: String,
        default: null
    },

    atendidaPorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        default: null
    },

    fechaReporte: {
        type: Date,
        default: Date.now
    },

    fechaResolucion: {
        type: Date,
        default: null
    }

});

module.exports = mongoose.model('Incidencia', incidenciaSchema);
