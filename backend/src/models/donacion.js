// src/models/donacion.js

const mongoose = require('mongoose');

const donacionSchema = new mongoose.Schema({

    donanteId: mongoose.Schema.Types.ObjectId,

    categoriaId: mongoose.Schema.Types.ObjectId,

    campanaId: mongoose.Schema.Types.ObjectId,

    titulo: String,

    descripcion: String,

    cantidad: Number,

    estadoArticulo: String,

    ubicacion: {
        provincia: String,
        canton: String,
        detalle: String
    },

    fotos: [{
        _id: false,
        url: String,
        nombreArchivo: String
    }],

    estado: String,

    fechaPublicacion: Date,

    fechaActualizacion: Date

}, {
    collection: 'donaciones',
    versionKey: false
});

module.exports = mongoose.model('Donacion', donacionSchema);
