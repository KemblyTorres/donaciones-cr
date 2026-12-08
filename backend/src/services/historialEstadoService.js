const mongoose = require('mongoose');
const HistorialEstado = require('../models/historialEstado');
const Solicitud = require('../models/solicitud');

// Construye el filtro según el usuario autenticado.
async function obtenerFiltroUsuario(usuario) {

    // Comprueba que el usuario esté activo.
    if (usuario?.estadoCuenta !== 'activo') {

        throw new Error('Usuario no autorizado');
    }

    // Obtiene las donaciones pertenecientes al donante.
    if (usuario.rol === 'donante' &&
        mongoose.isObjectIdOrHexString(usuario._id)) {

        const donaciones =
            mongoose.connection.collection('donaciones');

        const donacionesIds = await donaciones.distinct(
            '_id',
            {
                donanteId: new mongoose.Types.ObjectId(
                    usuario._id
                )
            }
        );

        return {
            donacionId: {
                $in: donacionesIds
            }
        };
    }

    // Obtiene los registros asociados a la organización.
    if (usuario.rol === 'organizacion' &&
        mongoose.isObjectIdOrHexString(
            usuario.organizacionId
        )) {

        const usuarios =
            mongoose.connection.collection('usuarios');

        const organizacionId =
            new mongoose.Types.ObjectId(
                usuario.organizacionId
            );

        // Obtiene las donaciones solicitadas por la organización.
        const donacionesIds = await Solicitud.distinct(
            'donacionId',
            {
                organizacionId: organizacionId
            }
        );

        // Obtiene los usuarios pertenecientes a la organización.
        const usuariosIds = await usuarios.distinct(
            '_id',
            {
                organizacionId: organizacionId,
                rol: 'organizacion'
            }
        );

        // Limita el historial a las donaciones y usuarios asociados.
        return {
            donacionId: {
                $in: donacionesIds
            },
            usuarioId: {
                $in: usuariosIds
            }
        };
    }

    throw new Error('Usuario no autorizado');
}

// Servicio para gestionar el historial de estados.
class HistorialEstadoService {

    // Obtiene todos los registros históricos autorizados.
    async obtenerTodos(usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.find(filtro)
            .sort({ fechaCambio: -1 });
    }

    // Obtiene un registro histórico por su identificador.
    async obtenerPorId(id, usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.findOne({
            $and: [
                filtro,
                { _id: id }
            ]
        });
    }

    // Obtiene el historial autorizado de una donación.
    async obtenerPorDonacion(donacionId, usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.find({
            $and: [
                filtro,
                { donacionId: donacionId }
            ]
        }).sort({ fechaCambio: 1 });
    }

    // Obtiene los cambios autorizados realizados por un usuario.
    async obtenerPorUsuario(usuarioId, usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.find({
            $and: [
                filtro,
                { usuarioId: usuarioId }
            ]
        }).sort({ fechaCambio: -1 });
    }

    // Obtiene los registros autorizados según el nuevo estado.
    async obtenerPorEstado(estado, usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.find({
            $and: [
                filtro,
                { estadoNuevo: estado }
            ]
        }).sort({ fechaCambio: -1 });
    }

    // Obtiene el último cambio de estado autorizado.
    async obtenerUltimoEstado(donacionId, usuario) {

        const filtro = await obtenerFiltroUsuario(usuario);

        return await HistorialEstado.findOne({
            $and: [
                filtro,
                { donacionId: donacionId }
            ]
        }).sort({ fechaCambio: -1, _id: -1 });
    }

    // Registra un cambio de estado de una donación.
    async registrarCambio(datos, session = null) {

        const registro = new HistorialEstado({
            donacionId: datos.donacionId,
            estadoAnterior: datos.estadoAnterior,
            estadoNuevo: datos.estadoNuevo,
            usuarioId: datos.usuarioId,
            observacion: datos.observacion,
            fechaCambio: new Date()
        });

        return await registro.save({ session });
    }
}

// Exporta una instancia del servicio.
module.exports = new HistorialEstadoService();