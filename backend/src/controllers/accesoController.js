
const accesoService = require('../services/accesoService');

//Controlador para registrar usuarios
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

//Controlador para iniciar sesión
const iniciarSesion = async (req, res) => {
    try {
        const { correo, password } = req.body;

        const usuario = await accesoService.iniciarSesion(
            correo,
            password
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            usuario
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);

        return res.status(401).json({
            mensaje: error.message
        });
    }
};

//controladores
module.exports = {
    registrarUsuario,
    iniciarSesion
};
