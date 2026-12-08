const mongoose = require('mongoose');

const solicitudService = require(
    '../services/solicitudService'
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

// Obtiene el identificador del usuario autenticado.
function obtenerUsuarioId(req) {

    return req.usuario?._id;
}

class SolicitudController {

    // Obtiene todas las solicitudes.
    async obtenerTodas(req, res) {

        try {

            const solicitudes =
                await solicitudService.obtenerTodas();

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene una solicitud por su identificador.
    async obtenerPorId(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const solicitud =
                await solicitudService.obtenerPorId(id);

            if (!solicitud) {

                return res.status(404).json({
                    mensaje: 'La solicitud no existe'
                });
            }

            return res.status(200).json(solicitud);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las solicitudes de una organización.
    async obtenerPorOrganizacion(req, res) {

        try {

            const { organizacionId } = req.params;

            if (!mongoose.isObjectIdOrHexString(organizacionId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de organización inválido'
                });
            }

            const solicitudes =
                await solicitudService.obtenerPorOrganizacion(
                    organizacionId
                );

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las solicitudes asociadas a un donante.
    async obtenerPorDonante(req, res) {

        try {

            const { donanteId } = req.params;

            if (!mongoose.isObjectIdOrHexString(donanteId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de donante inválido'
                });
            }

            const solicitudes =
                await solicitudService.obtenerPorDonante(
                    donanteId
                );

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las solicitudes asociadas a una donación.
    async obtenerPorDonacion(req, res) {

        try {

            const { donacionId } = req.params;

            if (!mongoose.isObjectIdOrHexString(donacionId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de donación inválido'
                });
            }

            const solicitudes =
                await solicitudService.obtenerPorDonacion(
                    donacionId
                );

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las solicitudes de una familia beneficiaria.
    async obtenerPorFamilia(req, res) {

        try {

            const { familiaId } = req.params;

            if (!mongoose.isObjectIdOrHexString(familiaId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de familia inválido'
                });
            }

            const solicitudes =
                await solicitudService.obtenerPorFamilia(
                    familiaId
                );

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las solicitudes según su estado.
    async obtenerPorEstado(req, res) {

        try {

            const { estado } = req.params;

            const estadosPermitidos = [
                'pendiente',
                'aceptada',
                'rechazada',
                'cancelada'
            ];

            if (!estadosPermitidos.includes(estado)) {

                return res.status(400).json({
                    mensaje: 'Estado inválido'
                });
            }

            const solicitudes =
                await solicitudService.obtenerPorEstado(estado);

            return res.status(200).json(solicitudes);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Registra una nueva solicitud.
    async crear(req, res) {

        try {

            const usuarioId = obtenerUsuarioId(req);

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'organizacion' ||
                !mongoose.isObjectIdOrHexString(
                    req.usuario.organizacionId
                )) {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para crear solicitudes'
                });
            }

            const datos = {
                ...req.body,
                organizacionId: req.usuario.organizacionId
            };

            const solicitud =
                await solicitudService.crear(datos, usuarioId);

            return res.status(201).json({
                mensaje: 'Solicitud registrada correctamente',
                solicitud: solicitud
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Acepta una solicitud.
    async aceptar(req, res) {

        try {

            const { id } = req.params;
            const usuarioId = obtenerUsuarioId(req);

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'donante') {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para aceptar solicitudes'
                });
            }

            const solicitud =
                await solicitudService.aceptar(id, usuarioId);

            return res.status(200).json({
                mensaje: 'Solicitud aceptada correctamente',
                solicitud: solicitud
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Rechaza una solicitud.
    async rechazar(req, res) {

        try {

            const { id } = req.params;
            const usuarioId = obtenerUsuarioId(req);
            const motivoRechazo = req.body?.motivoRechazo;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'donante') {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para rechazar solicitudes'
                });
            }

            if (typeof motivoRechazo !== 'string' ||
                motivoRechazo.trim() === '') {

                return res.status(400).json({
                    mensaje: 'Debe indicar el motivo del rechazo'
                });
            }

            const solicitud =
                await solicitudService.rechazar(
                    id,
                    usuarioId,
                    motivoRechazo
                );

            return res.status(200).json({
                mensaje: 'Solicitud rechazada correctamente',
                solicitud: solicitud
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Cancela una solicitud.
    async cancelar(req, res) {

        try {

            const { id } = req.params;
            const usuarioId = obtenerUsuarioId(req);

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'organizacion') {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para cancelar solicitudes'
                });
            }

            const solicitud =
                await solicitudService.cancelar(id, usuarioId);

            return res.status(200).json({
                mensaje: 'Solicitud cancelada correctamente',
                solicitud: solicitud
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Inicia el proceso de entrega.
    async iniciarEntrega(req, res) {

        try {

            const { id } = req.params;
            const usuarioId = obtenerUsuarioId(req);

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'donante') {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para iniciar entregas'
                });
            }

            const donacion =
                await solicitudService.iniciarEntrega(
                    id,
                    usuarioId
                );

            return res.status(200).json({
                mensaje: 'Entrega iniciada correctamente',
                donacion: donacion
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Confirma la recepción de una donación.
    async confirmarEntrega(req, res) {

        try {

            const { id } = req.params;
            const usuarioId = obtenerUsuarioId(req);

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            if (!mongoose.isObjectIdOrHexString(usuarioId)) {

                return res.status(401).json({
                    mensaje: 'Usuario no autenticado'
                });
            }

            if (req.usuario.rol !== 'organizacion') {

                return res.status(403).json({
                    mensaje: 'No tiene permiso para confirmar entregas'
                });
            }

            const donacion =
                await solicitudService.confirmarEntrega(
                    id,
                    usuarioId
                );

            return res.status(200).json({
                mensaje: 'Entrega confirmada correctamente',
                donacion: donacion
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }
}

module.exports = new SolicitudController();