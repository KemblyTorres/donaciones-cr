const HistorialEstado = require('../models/historialEstado');

// Servicio para gestionar el historial de estados.
class HistorialEstadoService {

    // Obtiene todos los registros históricos.
    async obtenerTodos() {
        return await HistorialEstado.find()
            .sort({ fechaCambio: -1 });
    }

    // Obtiene un registro histórico por su identificador.
    async obtenerPorId(id) {
        return await HistorialEstado.findById(id);
    }

    // Obtiene el historial de una donación.
    async obtenerPorDonacion(donacionId) {
        return await HistorialEstado.find({
            donacionId: donacionId
        }).sort({ fechaCambio: 1 });
    }

    // Obtiene los cambios realizados por un usuario.
    async obtenerPorUsuario(usuarioId) {
        return await HistorialEstado.find({
            usuarioId: usuarioId
        }).sort({ fechaCambio: -1 });
    }

    // Obtiene los registros según el nuevo estado.
    async obtenerPorEstado(estado) {
        return await HistorialEstado.find({
            estadoNuevo: estado
        }).sort({ fechaCambio: -1 });
    }

    // Obtiene el último cambio de estado de una donación.
    async obtenerUltimoEstado(donacionId) {
        return await HistorialEstado.findOne({
            donacionId: donacionId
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