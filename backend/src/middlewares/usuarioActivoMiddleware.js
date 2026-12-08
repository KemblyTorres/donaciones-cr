const mongoose = require('mongoose');
const Usuario = require('../models/usuario');

// Obtener y validar el usuario autenticado.
const verificarUsuarioActivo = async (req, res, next) => {

    try {

        const id = req.usuario?.id;

        if (!mongoose.isObjectIdOrHexString(id)) {

            return res.status(401).json({
                mensaje: 'Usuario no autenticado'
            });
        }

        const usuario = await Usuario.findById(id)
            .select('_id rol organizacionId estadoCuenta');

        if (!usuario) {

            return res.status(401).json({
                mensaje: 'El usuario no existe'
            });
        }

        if (usuario.estadoCuenta !== 'activo') {

            return res.status(403).json({
                mensaje: 'La cuenta se encuentra bloqueada'
            });
        }

        // Actualizar los datos del usuario autenticado.
        req.usuario = {
            id: usuario._id.toString(),
            _id: usuario._id,
            rol: usuario.rol,
            organizacionId: usuario.organizacionId,
            estadoCuenta: usuario.estadoCuenta
        };

        next();

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: 'Error al verificar el usuario'
        });
    }
};

module.exports = verificarUsuarioActivo;