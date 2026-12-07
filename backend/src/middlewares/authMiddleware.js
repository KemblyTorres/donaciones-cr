
const jwt = require('jsonwebtoken');

// Middleware para verificar el token
const verificarToken = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        // Verificar que exista el token
        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No se proporcionó un token de acceso'
            });
        }

        // Extraer el token
        const token = authorization.split(' ')[1];

        // Verificar el token
        const datosToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Guardar los datos del usuario
        req.usuario = datosToken;

        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado'
        });
    }
};

// Middleware para verificar los roles permitidos
const verificarRol = (...rolesPermitidos) => {
    return (req, res, next) => {

        // Verificar que exista un usuario autenticado
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Debe iniciar sesión para acceder'
            });
        }

        // Verificar si el rol está autorizado
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tiene permisos para realizar esta acción'
            });
        }

        next();
    };
};

module.exports = {
    verificarToken,
    verificarRol
};
