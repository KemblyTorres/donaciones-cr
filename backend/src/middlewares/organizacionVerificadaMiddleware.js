const mongoose = require('mongoose');

const Organizacion = require('../models/organizacion');

// Verifica la organización asociada al usuario.
const verificarOrganizacion = async (req, res, next) => {

    try {

        if (req.usuario?.rol !== 'organizacion') {

            return res.status(403).json({
                mensaje: 'Debe pertenecer a una organización'
            });
        }

        const organizacionId = req.usuario.organizacionId;

        if (!mongoose.isObjectIdOrHexString(organizacionId)) {

            return res.status(403).json({
                mensaje: 'El usuario no tiene una organización válida'
            });
        }

        const organizacion = await Organizacion.findById(
            organizacionId
        ).select('_id estadoVerificacion');

        if (!organizacion) {

            return res.status(403).json({
                mensaje: 'La organización no existe'
            });
        }

        if (organizacion.estadoVerificacion !== 'verificada') {

            return res.status(403).json({
                mensaje: 'La organización no se encuentra verificada'
            });
        }

        next();

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: 'Error al verificar la organización'
        });
    }
};

module.exports = verificarOrganizacion;