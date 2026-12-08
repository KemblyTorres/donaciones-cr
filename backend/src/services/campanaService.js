// src/services/campanaService.js

const Campana = require('../models/campana');
const Donacion = require('../models/donacion');

// Crear una campaña
async function crearCampana(datos) {
    return await Campana.create({
        ...datos,
        estado: 'activa'
    });
}

// Listar campañas
async function listarCampanas(parametros) {

    const filtro = {};

    if (parametros.estado) {
        filtro.estado = parametros.estado;
    }

    if (parametros.tipo) {
        filtro.tipo = parametros.tipo;
    }

    return await Campana.find(filtro)
        .sort({ fechaInicio: -1 });
}

// Consultar una campaña
async function obtenerCampana(id) {
    return await Campana.findById(id);
}

// Cerrar una campaña
async function cerrarCampana(id, organizacionId) {

    return await Campana.findOneAndUpdate(
        {
            _id: id,
            organizacionId,
            estado: 'activa'
        },
        {
            $set: {
                estado: 'finalizada'
            }
        },
        { new: true }
    );
}

// Consultar las donaciones de una campaña
async function listarDonacionesCampana(campanaId) {

    return await Donacion.find({
        campanaId,
        estado: 'disponible'
    });
}

// Asociar una donación a una campaña
async function asociarDonacion(campanaId, donacionId, donanteId) {

    const campana = await Campana.findOne({
        _id: campanaId,
        estado: 'activa'
    });

    if (!campana) {
        return null;
    }

    return await Donacion.findOneAndUpdate(
        {
            _id: donacionId,
            donanteId,
            estado: 'disponible'
        },
        {
            $set: {
                campanaId,
                fechaActualizacion: new Date()
            }
        },
        { new: true }
    );
}

module.exports = {
    crearCampana,
    listarCampanas,
    obtenerCampana,
    cerrarCampana,
    listarDonacionesCampana,
    asociarDonacion
};