// src/models/campana.js

const mongoose = require('mongoose');

const campanaSchema = new mongoose.Schema({

    organizacionId: mongoose.Schema.Types.ObjectId,

    titulo: String,

    descripcion: String,

    tipo: String,

    categoriasIds: [mongoose.Schema.Types.ObjectId],

    fechaInicio: Date,

    fechaFin: Date,

    estado: String

}, {
    collection: 'campanas',
    versionKey: false
});

module.exports = mongoose.model('Campana', campanaSchema);