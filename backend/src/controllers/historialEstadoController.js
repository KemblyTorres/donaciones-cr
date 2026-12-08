const mongoose = require('mongoose');

const historialEstadoService = require(
    '../services/historialEstadoService'
);

// Maneja los errores de las operaciones.
function manejarError(res, error) {

    if (error.name === 'ValidationError' ||
        error.name === 'CastError' ||
        error.code === 121) {

        return res.status(400).json({
            mensaje: 'Los datos proporcionados no son válidos'
        });
    }

    console.error(error);

    return res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
}

class HistorialEstadoController {

    // Obtiene todos los registros históricos autorizados.
    async obtenerTodos(req, res) {

        try {

            const historial =
                await historialEstadoService.obtenerTodos(
                    req.usuario
                );

            return res.status(200).json(historial);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene un registro histórico por su identificador.
    async obtenerPorId(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const registro =
                await historialEstadoService.obtenerPorId(
                    id,
                    req.usuario
                );

            if (!registro) {

                return res.status(404).json({
                    mensaje: 'El registro histórico no existe'
                });
            }

            return res.status(200).json(registro);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene el historial de una donación.
    async obtenerPorDonacion(req, res) {

        try {

            const { donacionId } = req.params;

            if (!mongoose.isObjectIdOrHexString(donacionId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de donación inválido'
                });
            }

            const historial =
                await historialEstadoService.obtenerPorDonacion(
                    donacionId,
                    req.usuario
                );

            return res.status(200).json(historial);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene los cambios realizados por un usuario.
    async obtenerPorUsuario(req, res) {

        try {

            const { usuarioId } = req.params;

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de usuario inválido'
                });
            }

            const historial =
                await historialEstadoService.obtenerPorUsuario(
                    usuarioId,
                    req.usuario
                );

            return res.status(200).json(historial);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene los registros según su estado nuevo.
    async obtenerPorEstado(req, res) {

        try {

            const { estado } = req.params;

            const estadosPermitidos = [
                'disponible',
                'solicitada',
                'aceptada',
                'en_entrega',
                'entregada',
                'cancelada'
            ];

            if (!estadosPermitidos.includes(estado)) {

                return res.status(400).json({
                    mensaje: 'Estado inválido'
                });
            }

            const historial =
                await historialEstadoService.obtenerPorEstado(
                    estado,
                    req.usuario
                );

            return res.status(200).json(historial);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene el último cambio de estado autorizado.
    async obtenerUltimoEstado(req, res) {

        try {

            const { donacionId } = req.params;

            if (!mongoose.isObjectIdOrHexString(donacionId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de donación inválido'
                });
            }

            const registro =
                await historialEstadoService.obtenerUltimoEstado(
                    donacionId,
                    req.usuario
                );

            if (!registro) {

                return res.status(404).json({
                    mensaje: 'No existe historial para esta donación'
                });
            }

            return res.status(200).json(registro);

        } catch (error) {

            return manejarError(res, error);
        }
    }
}

module.exports = new HistorialEstadoController();