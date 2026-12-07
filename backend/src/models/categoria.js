
const mongoose = require('mongoose');

const categoriaSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    descripcion: {
        type: String,
        default: null
    },

    activa: {
        type: Boolean,
        required: true,
        default: true
    }

});

module.exports = mongoose.model('Categoria', categoriaSchema);
