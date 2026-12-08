// src/services/donacionService.js

const Donacion = require('../models/donacion');

// Publicar una donación
async function crearDonacion(datos) {
    return await Donacion.create({
        ...datos,
        estado: 'disponible',
        fechaPublicacion: new Date(),
        fechaActualizacion: new Date()
    });
}

// Listar donaciones con filtros y paginación
async function listarDonaciones(parametros) {

    const filtro = {
        estado: 'disponible'
    };

    if (parametros.categoriaId) {
        filtro.categoriaId = parametros.categoriaId;
    }

    if (parametros.provincia) {
        filtro['ubicacion.provincia'] = parametros.provincia;
    }

    if (parametros.estadoArticulo) {
        filtro.estadoArticulo = parametros.estadoArticulo;
    }

    if (parametros.buscar) {
        filtro.$text = {
            $search: parametros.buscar
        };
    }

    const pagina = Math.max(
        1, parseInt(parametros.pagina, 10) || 1
    );

    const limite = Math.min(
        100, Math.max(1, parseInt(parametros.limite, 10) || 10)
    );

    const total = await Donacion.countDocuments(filtro);

    const donaciones = await Donacion.find(filtro)
        .sort({ fechaPublicacion: -1 })
        .skip((pagina - 1) * limite)
        .limit(limite);

    return {
        donaciones,
        total,
        pagina,
        totalPaginas: Math.ceil(total / limite)
    };
}

// Consultar una donación por ID
async function obtenerDonacion(id) {
    return await Donacion.findById(id);
}

// Consultar las donaciones de un donante
async function misDonaciones(donanteId) {
    return await Donacion.find({ donanteId })
        .sort({ fechaPublicacion: -1 });
}

// Editar una donación disponible
async function actualizarDonacion(id, donanteId, datos) {

    const cambios = {};

    const campos = [
        'titulo',
        'descripcion',
        'cantidad',
        'categoriaId',
        'estadoArticulo',
        'ubicacion',
        'fotos',
        'campanaId'
    ];

    for (const campo of campos) {
        if (datos[campo] !== undefined) {
            cambios[campo] = datos[campo];
        }
    }

    cambios.fechaActualizacion = new Date();

    return await Donacion.findOneAndUpdate(
        {
            _id: id,
            donanteId,
            estado: 'disponible'
        },
        { $set: cambios },
        { new: true }
    );
}

// Cancelar una donación disponible
async function cancelarDonacion(id, donanteId) {
    return await Donacion.findOneAndUpdate(
        {
            _id: id,
            donanteId,
            estado: 'disponible'
        },
        {
            $set: {
                estado: 'cancelada',
                fechaActualizacion: new Date()
            }
        },
        { new: true }
    );
}

module.exports = {
    crearDonacion,
    listarDonaciones,
    obtenerDonacion,
    misDonaciones,
    actualizarDonacion,
    cancelarDonacion
};