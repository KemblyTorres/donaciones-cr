
const accesoService = require('../services/accesoService');

// Controlador para registrar usuarios
const registrarUsuario = async (req, res) => {
    try {

        const usuario = await accesoService.registrarUsuario(req.body);

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario
        });

    } catch (error) {

        console.error('Error al registrar usuario:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El correo ya se encuentra registrado'
            });
        }

        return res.status(400).json({
            mensaje: error.message
        });
    }
};

module.exports = {
    registrarUsuario
};
