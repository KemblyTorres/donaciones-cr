const mongoose = require('mongoose');

const familiaBeneficiariaService = require(
    '../services/familiaBeneficiariaService'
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

class FamiliaBeneficiariaController {

    // Obtiene las familias de la organización autenticada.
    async obtenerTodas(req, res) {

        try {

            const familias =
                await familiaBeneficiariaService.obtenerPorOrganizacion(
                    req.usuario.organizacionId
                );

            return res.status(200).json(familias);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene una familia por su identificador.
    async obtenerPorId(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const familia =
                await familiaBeneficiariaService.obtenerPorId(
                    id,
                    req.usuario.organizacionId
                );

            if (!familia) {

                return res.status(404).json({
                    mensaje: 'La familia beneficiaria no existe'
                });
            }

            return res.status(200).json(familia);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las familias de una organización.
    async obtenerPorOrganizacion(req, res) {

        try {

            const { organizacionId } = req.params;

            if (!mongoose.isObjectIdOrHexString(organizacionId)) {

                return res.status(400).json({
                    mensaje: 'Identificador de organización inválido'
                });
            }

            if (String(organizacionId) !==
                String(req.usuario.organizacionId)) {

                return res.status(403).json({
                    mensaje: 'No tiene acceso a esta organización'
                });
            }

            const familias =
                await familiaBeneficiariaService.obtenerPorOrganizacion(
                    req.usuario.organizacionId
                );

            return res.status(200).json(familias);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las familias según su estado.
    async obtenerPorEstado(req, res) {

        try {

            const { estado } = req.params;

            const estadosPermitidos = [
                'activa',
                'inactiva'
            ];

            if (!estadosPermitidos.includes(estado)) {

                return res.status(400).json({
                    mensaje: 'Estado inválido'
                });
            }

            const familias =
                await familiaBeneficiariaService.obtenerPorEstado(
                    estado,
                    req.usuario.organizacionId
                );

            return res.status(200).json(familias);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Obtiene las familias según su provincia.
    async obtenerPorProvincia(req, res) {

        try {

            const { provincia } = req.params;

            const provinciasPermitidas = [
                'San José',
                'Alajuela',
                'Cartago',
                'Heredia',
                'Guanacaste',
                'Puntarenas',
                'Limón'
            ];

            if (!provinciasPermitidas.includes(provincia)) {

                return res.status(400).json({
                    mensaje: 'Provincia inválida'
                });
            }

            const familias =
                await familiaBeneficiariaService.obtenerPorProvincia(
                    provincia,
                    req.usuario.organizacionId
                );

            return res.status(200).json(familias);

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Registra una nueva familia beneficiaria.
    async crear(req, res) {

        try {

            const datos = {
                ...req.body,
                organizacionId: req.usuario.organizacionId
            };

            const familia =
                await familiaBeneficiariaService.crear(datos);

            return res.status(201).json({
                mensaje: 'Familia beneficiaria registrada correctamente',
                familia: familia
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Actualiza la información de una familia.
    async actualizar(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const familia =
                await familiaBeneficiariaService.actualizar(
                    id,
                    req.body,
                    req.usuario.organizacionId
                );

            if (!familia) {

                return res.status(404).json({
                    mensaje: 'La familia beneficiaria no existe'
                });
            }

            return res.status(200).json({
                mensaje: 'Familia beneficiaria actualizada correctamente',
                familia: familia
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Desactiva una familia beneficiaria.
    async desactivar(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const familia =
                await familiaBeneficiariaService.desactivar(
                    id,
                    req.usuario.organizacionId
                );

            if (!familia) {

                return res.status(404).json({
                    mensaje: 'La familia beneficiaria no existe'
                });
            }

            return res.status(200).json({
                mensaje: 'Familia beneficiaria desactivada correctamente',
                familia: familia
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }

    // Activa una familia beneficiaria.
    async activar(req, res) {

        try {

            const { id } = req.params;

            if (!mongoose.isObjectIdOrHexString(id)) {

                return res.status(400).json({
                    mensaje: 'Identificador inválido'
                });
            }

            const familia =
                await familiaBeneficiariaService.activar(
                    id,
                    req.usuario.organizacionId
                );

            if (!familia) {

                return res.status(404).json({
                    mensaje: 'La familia beneficiaria no existe'
                });
            }

            return res.status(200).json({
                mensaje: 'Familia beneficiaria activada correctamente',
                familia: familia
            });

        } catch (error) {

            return manejarError(res, error);
        }
    }
}

module.exports = new FamiliaBeneficiariaController();