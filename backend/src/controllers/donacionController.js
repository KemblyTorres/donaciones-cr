const servicio = require('../services/donacionService');

function manejarError(error, res) {
    if (error.code === 121) {
        return res.status(400).json({
            mensaje: 'Los datos no cumplen las validaciones de MongoDB'
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            mensaje: 'El registro ya existe'
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            mensaje: 'Identificador o dato inválido'
        });
    }

    return res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
}

// Publicar donación
async function crear(req, res) {
    try {
        const resultado = await servicio.crearDonacion(req.body);
        res.status(201).json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Listar donaciones
async function listar(req, res) {
    try {
        const resultado = await servicio.listarDonaciones(req.query);
        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Consultar detalle
async function obtener(req, res) {
    try {
        const resultado = await servicio.obtenerDonacion(req.params.id);

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Donación no encontrada'
            });
        }

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Consultar donaciones propias
async function misDonaciones(req, res) {
    try {
        const resultado = await servicio.misDonaciones(
            req.params.donanteId
        );

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Actualizar donación
async function actualizar(req, res) {
    try {
        const resultado = await servicio.actualizarDonacion(
            req.params.id,
            req.body.donanteId,
            req.body
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Donación no encontrada o no disponible'
            });
        }

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Cancelar donación
async function cancelar(req, res) {
    try {
        const resultado = await servicio.cancelarDonacion(
            req.params.id,
            req.body.donanteId
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'No se pudo cancelar la donación'
            });
        }

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

module.exports = {
    crear,
    listar,
    obtener,
    misDonaciones,
    actualizar,
    cancelar
};