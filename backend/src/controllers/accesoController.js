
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

// Controlador para registrar organizaciones
const registrarOrganizacion = async (req, res) => {
    try {
        const resultado = await accesoService.registrarOrganizacion(req.body);

        return res.status(201).json(resultado);

    } catch (error) {
        console.error('Error al registrar organización:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El correo o la cédula jurídica ya se encuentran registrados'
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

const actualizarEstadoUsuario = async (req, res) => {
    try {
        const usuario = await accesoService.actualizarEstadoUsuario(
            req.params.id,
            req.body.estadoCuenta
        );

        res.status(200).json({
            mensaje: 'Estado de la cuenta actualizado correctamente',
            usuario
        });

    } catch (error) {
        res.status(400).json({
            mensaje: error.message
        });
    }
};


// Consultar todos los usuarios
const consultarUsuarios = async (req, res) => {
    try {

        const usuarios = await accesoService.consultarUsuarios();

        return res.status(200).json(usuarios);

    } catch (error) {

        console.error('Error al consultar usuarios:', error.message);

        return res.status(500).json({
            mensaje: 'No se pudieron consultar los usuarios'
        });
    }
};


//controladores
module.exports = {
    registrarUsuario,
    iniciarSesion,
    actualizarEstadoUsuario,
    consultarUsuarios,
    registrarOrganizacion
};

