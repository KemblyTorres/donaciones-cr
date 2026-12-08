const servicio = require('../services/campanaService');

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

// Crear campaña
async function crear(req, res) {
    try {
        const resultado = await servicio.crearCampana(req.body);
        res.status(201).json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Listar campañas
async function listar(req, res) {
    try {
        const resultado = await servicio.listarCampanas(req.query);
        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Consultar campaña
async function obtener(req, res) {
    try {
        const resultado = await servicio.obtenerCampana(req.params.id);

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Campaña no encontrada'
            });
        }

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Cerrar campaña
async function cerrar(req, res) {
    try {
        const resultado = await servicio.cerrarCampana(
            req.params.id,
            req.body.organizacionId
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Campaña no encontrada o no activa'
            });
        }

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Listar donaciones asociadas
async function listarDonaciones(req, res) {
    try {
        const resultado = await servicio.listarDonacionesCampana(
            req.params.id
        );

        res.json(resultado);
    } catch (error) {
        manejarError(error, res);
    }
}

// Asociar donación a campaña
async function asociarDonacion(req, res) {
    try {
        const resultado = await servicio.asociarDonacion(
            req.params.id,
            req.body.donacionId,
            req.body.donanteId
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'No se pudo asociar la donación'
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
    cerrar,
    listarDonaciones,
    asociarDonacion
};