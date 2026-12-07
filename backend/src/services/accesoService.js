
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario');


// Registrar un usuario
const registrarUsuario = async (datos) => {

    const {
        nombre,
        correo,
        password,
        telefono,
        rol,
        organizacionId
    } = datos;

    
    // Validar campos obligatorios
    if (!nombre || !correo || !password || !rol) {
        throw new Error('Faltan campos obligatorios');
    }

    // No permitir registrar administradores públicamente
    if (rol === 'administrador') {
        throw new Error('No se permite registrar administradores desde esta ruta');
    }

    // Validar los roles permitidos para el registro
    if (rol !== 'donante' && rol !== 'organizacion') {
        throw new Error('El rol seleccionado no es válido');
    }

    // Validar que las organizaciones tengan su identificador
    if (rol === 'organizacion' && !organizacionId) {
        throw new Error('Debe indicar el identificador de la organización');
    }

    // Verificar si el correo ya está registrado
    const usuarioExistente = await Usuario.findOne({
        correo: correo.toLowerCase().trim()
    });

    if (usuarioExistente) {
        throw new Error('El correo ya se encuentra registrado');
    }

    // Cifrar la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Crear el usuario
    const nuevoUsuario = new Usuario({
        nombre,
        correo: correo.toLowerCase().trim(),
        passwordHash,
        telefono,
        rol,
        organizacionId: rol === 'organizacion' ? organizacionId : null,
        estadoCuenta: 'activo',
        fechaRegistro: new Date()
    });

    // Guardar en MongoDB
    await nuevoUsuario.save();

    // Devolver usuario sin contraseña
    return {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        rol: nuevoUsuario.rol,
        organizacionId: nuevoUsuario.organizacionId,
        estadoCuenta: nuevoUsuario.estadoCuenta,
        fechaRegistro: nuevoUsuario.fechaRegistro
    };
};

// Iniciar sesión
const iniciarSesion = async (correo, password) => {

    // Validar los datos recibidos
    if (!correo || !password) {
        throw new Error('Debe ingresar el correo y la contraseña');
    }

    // Buscar el usuario por correo
    const usuario = await Usuario.findOne({
        correo: correo.toLowerCase().trim()
    });

    // Verificar que el usuario exista
    if (!usuario) {
        throw new Error('Correo o contraseña incorrectos');
    }

    // Verificar la contraseña con bcrypt
    const passwordValida = await bcrypt.compare(
        password,
        usuario.passwordHash
    );

    if (!passwordValida) {
        throw new Error('Correo o contraseña incorrectos');
    }

    // Verificar que la cuenta esté activa
    if (usuario.estadoCuenta !== 'activo') {
        throw new Error('La cuenta se encuentra bloqueada');
    }

    const token = jwt.sign(
    {
        id: usuario._id,
        rol: usuario.rol
    },
    process.env.JWT_SECRET,
    {
        expiresIn: '2h'
    }
);

// Devolver información del usuario y token
return {
    id: usuario._id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    organizacionId: usuario.organizacionId,
    estadoCuenta: usuario.estadoCuenta,
    token
};
};

module.exports = {
    registrarUsuario,
    iniciarSesion
};