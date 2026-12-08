const mongoose = require('mongoose');
const Solicitud = require('../models/solicitud');
const FamiliaBeneficiaria = require('../models/familiaBeneficiaria');
const historialEstadoService = require('./historialEstadoService');

// Construye el filtro según el usuario autenticado.
function obtenerFiltroUsuario(usuario) {

    if (usuario?.estadoCuenta !== 'activo') {

        throw new Error('Usuario no autorizado');
    }

    if (usuario.rol === 'donante' &&
        mongoose.isObjectIdOrHexString(usuario._id)) {

        return {
            donanteId: usuario._id
        };
    }

    if (usuario.rol === 'organizacion' &&
        mongoose.isObjectIdOrHexString(usuario.organizacionId)) {

        return {
            organizacionId: usuario.organizacionId
        };
    }

    throw new Error('Usuario no autorizado');
}

// Verifica el usuario responsable de una operación.
async function validarUsuarioResponsable(usuarioId, rol) {

    if (!mongoose.isObjectIdOrHexString(usuarioId)) {

        throw new Error('Identificador de usuario inválido');
    }

    const usuarios = mongoose.connection.collection('usuarios');

    const usuario = await usuarios.findOne(
        {
            _id: new mongoose.Types.ObjectId(usuarioId)
        },
        {
            projection: {
                _id: 1,
                rol: 1,
                organizacionId: 1,
                estadoCuenta: 1
            }
        }
    );

    if (!usuario) {

        throw new Error('El usuario no existe');
    }

    if (usuario.estadoCuenta !== 'activo') {

        throw new Error('La cuenta se encuentra bloqueada');
    }

    if (usuario.rol !== rol) {

        throw new Error('El usuario no tiene permisos para esta operación');
    }

    // Verifica la organización asociada al usuario.
    if (rol === 'organizacion') {

        if (!mongoose.isObjectIdOrHexString(
            usuario.organizacionId
        )) {

            throw new Error(
                'El usuario no tiene una organización válida'
            );
        }

        const organizaciones =
            mongoose.connection.collection('organizaciones');

        const organizacion = await organizaciones.findOne({
            _id: new mongoose.Types.ObjectId(
                usuario.organizacionId
            ),
            estadoVerificacion: 'verificada'
        });

        if (!organizacion) {

            throw new Error(
                'La organización no se encuentra verificada'
            );
        }
    }

    return usuario;
}

// Servicio para gestionar las solicitudes y entregas.
class SolicitudService {

    // Obtiene las solicitudes del usuario autenticado.
    async obtenerTodas(usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        return await Solicitud.find(filtro).sort({
            fechaSolicitud: -1
        });
    }

    // Obtiene una solicitud por su identificador.
    async obtenerPorId(id, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        return await Solicitud.findOne({
            _id: id,
            ...filtro
        });
    }

    // Obtiene las solicitudes de la organización autenticada.
    async obtenerPorOrganizacion(organizacionId, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        if (usuario.rol !== 'organizacion' ||
            String(organizacionId) !==
            String(usuario.organizacionId)) {

            throw new Error('Organización no autorizada');
        }

        return await Solicitud.find(filtro).sort({
            fechaSolicitud: -1
        });
    }

    // Obtiene las solicitudes del donante autenticado.
    async obtenerPorDonante(donanteId, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        if (usuario.rol !== 'donante' ||
            String(donanteId) !== String(usuario._id)) {

            throw new Error('Donante no autorizado');
        }

        return await Solicitud.find(filtro).sort({
            fechaSolicitud: -1
        });
    }

    // Obtiene las solicitudes asociadas a una donación.
    async obtenerPorDonacion(donacionId, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        return await Solicitud.find({
            donacionId: donacionId,
            ...filtro
        }).sort({
            fechaSolicitud: -1
        });
    }

    // Obtiene las solicitudes de una familia beneficiaria.
    async obtenerPorFamilia(familiaId, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        if (usuario.rol !== 'organizacion') {

            throw new Error('Usuario no autorizado');
        }

        return await Solicitud.find({
            familiaId: familiaId,
            ...filtro
        }).sort({
            fechaSolicitud: -1
        });
    }

    // Obtiene las solicitudes según su estado.
    async obtenerPorEstado(estado, usuario) {

        const filtro = obtenerFiltroUsuario(usuario);

        return await Solicitud.find({
            estado: estado,
            ...filtro
        }).sort({
            fechaSolicitud: -1
        });
    }

    // Registra una nueva solicitud de donación.
    async crear(datos, usuarioId) {

        const donaciones = mongoose.connection.collection('donaciones');
        const organizaciones = mongoose.connection.collection('organizaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(datos.donacionId) ||
            !mongoose.isObjectIdOrHexString(datos.organizacionId) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        const donacionId = new mongoose.Types.ObjectId(datos.donacionId);
        const organizacionId = new mongoose.Types.ObjectId(datos.organizacionId);

        // Verifica el usuario responsable de la solicitud.
        const usuario = await validarUsuarioResponsable(
            usuarioId,
            'organizacion'
        );

        // Comprueba que el usuario pertenezca a la organización.
        if (usuario.organizacionId?.toString() !==
            organizacionId.toString()) {

            throw new Error(
                'El usuario no pertenece a esta organización'
            );
        }
        // Comprueba que la organización exista.
        const organizacion = await organizaciones.findOne({
            _id: organizacionId
        });

        if (!organizacion) {
            throw new Error('La organización no existe');
        }

        // Comprueba que la organización esté verificada.
        if (organizacion.estadoVerificacion !== 'verificada') {
            throw new Error('La organización no está verificada');
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Comprueba la disponibilidad de la donación.
        if (donacion.estado !== 'disponible') {
            throw new Error('La donación no está disponible');
        }

        // Valida la familia beneficiaria, si fue asignada.
        if (datos.familiaId != null) {

            if (!mongoose.isObjectIdOrHexString(datos.familiaId)) {
                throw new Error('Identificador de familia inválido');
            }

            const familia = await FamiliaBeneficiaria.findOne({
                _id: datos.familiaId,
                organizacionId: organizacionId,
                estado: 'activa'
            });

            if (!familia) {
                throw new Error(
                    'La familia no existe, está inactiva o no pertenece a la organización'
                );
            }
        }

        // Comprueba que no exista una solicitud activa.
        const solicitudExistente = await Solicitud.findOne({
            donacionId: donacionId,
            estado: {
                $in: ['pendiente', 'aceptada']
            }
        });

        if (solicitudExistente) {
            throw new Error('La donación ya tiene una solicitud activa');
        }

        // Prepara la nueva solicitud.
        const solicitud = new Solicitud({
            donacionId: donacionId,
            organizacionId: organizacionId,
            familiaId: datos.familiaId ?? null,
            donanteId: donacion.donanteId,
            mensaje: datos.mensaje,
            estado: 'pendiente',
            motivoRechazo: null,
            fechaSolicitud: new Date(),
            fechaRespuesta: null
        });

        // Valida la solicitud antes de modificar la donación.
        await solicitud.validate();

        // Reserva la donación mediante una actualización condicionada.
        const resultado = await donaciones.updateOne(
            {
                _id: donacionId,
                estado: 'disponible'
            },
            {
                $set: {
                    estado: 'solicitada',
                    fechaActualizacion: new Date()
                }
            }
        );

        if (resultado.modifiedCount !== 1) {
            throw new Error('La donación ya no está disponible');
        }

        try {

            // Guarda la solicitud.
            await solicitud.save();

            // Registra el cambio de estado.
            await historialEstadoService.registrarCambio({
                donacionId: donacionId,
                estadoAnterior: 'disponible',
                estadoNuevo: 'solicitada',
                usuarioId: usuarioId,
                observacion: 'Solicitud registrada por una organización'
            });

            return solicitud;

        } catch (error) {

            // Intenta revertir las operaciones realizadas.
            try {

                await Solicitud.deleteOne({
                    _id: solicitud._id,
                    estado: 'pendiente'
                });

                await donaciones.updateOne(
                    {
                        _id: donacionId,
                        estado: 'solicitada'
                    },
                    {
                        $set: {
                            estado: 'disponible',
                            fechaActualizacion: new Date()
                        }
                    }
                );

            } catch (errorReversion) {

                console.error(
                    'Error al revertir la solicitud:',
                    errorReversion.message
                );
            }

            throw error;
        }
    }

    // Acepta una solicitud de donación.
    async aceptar(id, usuarioId) {

        const donaciones = mongoose.connection.collection('donaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        // Verifica el usuario responsable de la aceptación.
        await validarUsuarioResponsable(
            usuarioId,
            'donante'
        );

        // Comprueba que la solicitud pertenezca al donante.
        const solicitud = await Solicitud.findOne({
            _id: id,
            donanteId: usuarioId
        });

        if (!solicitud) {
            throw new Error('La solicitud no existe');
        }

        // Comprueba que la solicitud esté pendiente.
        if (solicitud.estado !== 'pendiente') {
            throw new Error('La solicitud no está pendiente');
        }

        // Comprueba que el usuario sea el donante.
        if (solicitud.donanteId.toString() !== usuarioId.toString()) {
            throw new Error('No tiene permiso para aceptar esta solicitud');
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: solicitud.donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Verifica el propietario actual de la donación.
        if (donacion.donanteId?.toString() !== usuarioId.toString()) {
            throw new Error('El usuario no es propietario de la donación');
        }

        // Comprueba el estado de la donación.
        if (donacion.estado !== 'solicitada') {
            throw new Error('La donación no está en estado solicitada');
        }

        // Verifica la familia beneficiaria asignada.
        if (solicitud.familiaId) {

            const familia = await FamiliaBeneficiaria.findOne({
                _id: solicitud.familiaId,
                organizacionId: solicitud.organizacionId,
                estado: 'activa'
            });

            if (!familia) {
                throw new Error('La familia beneficiaria ya no es válida');
            }
        }

        const fechaRespuesta = new Date();

        // Actualiza el estado de la donación.
        const resultado = await donaciones.updateOne(
            {
                _id: solicitud.donacionId,
                donanteId: solicitud.donanteId,
                estado: 'solicitada'
            },
            {
                $set: {
                    estado: 'aceptada',
                    fechaActualizacion: fechaRespuesta
                }
            }
        );

        if (resultado.modifiedCount !== 1) {
            throw new Error('No se pudo aceptar la donación');
        }

        let solicitudActualizada = null;

        try {

            // Actualiza el estado de la solicitud.
            solicitudActualizada = await Solicitud.findOneAndUpdate(
                {
                    _id: solicitud._id,
                    estado: 'pendiente'
                },
                {
                    $set: {
                        estado: 'aceptada',
                        fechaRespuesta: fechaRespuesta
                    }
                },
                {
                    returnDocument: 'after',
                    runValidators: true
                }
            );

            if (!solicitudActualizada) {
                throw new Error('No se pudo actualizar la solicitud');
            }

            // Registra el cambio en el historial.
            await historialEstadoService.registrarCambio({
                donacionId: solicitud.donacionId,
                estadoAnterior: 'solicitada',
                estadoNuevo: 'aceptada',
                usuarioId: usuarioId,
                observacion: 'Solicitud aceptada por el donante'
            });

            return solicitudActualizada;

        } catch (error) {

            // Intenta revertir las operaciones realizadas.
            try {

                if (solicitudActualizada) {

                    await Solicitud.updateOne(
                        {
                            _id: solicitud._id,
                            estado: 'aceptada',
                            fechaRespuesta: fechaRespuesta
                        },
                        {
                            $set: {
                                estado: 'pendiente',
                                fechaRespuesta: solicitud.fechaRespuesta
                            }
                        },
                        {
                            runValidators: true
                        }
                    );
                }

                await donaciones.updateOne(
                    {
                        _id: solicitud.donacionId,
                        estado: 'aceptada',
                        fechaActualizacion: fechaRespuesta
                    },
                    {
                        $set: {
                            estado: 'solicitada',
                            fechaActualizacion: new Date()
                        }
                    }
                );

            } catch (errorReversion) {

                console.error(
                    'Error al revertir la aceptación:',
                    errorReversion.message
                );
            }

            throw error;
        }
    }

    // Rechaza una solicitud de donación.
    async rechazar(id, usuarioId, motivoRechazo) {

        const donaciones = mongoose.connection.collection('donaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        // Valida el motivo del rechazo.
        if (typeof motivoRechazo !== 'string' ||
            motivoRechazo.trim() === '') {

            throw new Error('Debe indicar el motivo del rechazo');
        }

        motivoRechazo = motivoRechazo.trim();

        // Verifica el usuario responsable del rechazo.
        await validarUsuarioResponsable(
            usuarioId,
            'donante'
        );

        // Comprueba que la solicitud pertenezca al donante.
        const solicitud = await Solicitud.findOne({
            _id: id,
            donanteId: usuarioId
        });

        if (!solicitud) {
            throw new Error('La solicitud no existe');
        }

        // Comprueba que la solicitud esté pendiente.
        if (solicitud.estado !== 'pendiente') {
            throw new Error('La solicitud no está pendiente');
        }

        // Comprueba que el usuario sea el donante.
        if (solicitud.donanteId.toString() !== usuarioId.toString()) {
            throw new Error('No tiene permiso para rechazar esta solicitud');
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: solicitud.donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Verifica el propietario de la donación.
        if (donacion.donanteId?.toString() !== usuarioId.toString()) {
            throw new Error('El usuario no es propietario de la donación');
        }

        // Comprueba el estado de la donación.
        if (donacion.estado !== 'solicitada') {
            throw new Error('La donación no está en estado solicitada');
        }

        const fechaRespuesta = new Date();

        // Actualiza el estado de la solicitud.
        const solicitudActualizada = await Solicitud.findOneAndUpdate(
            {
                _id: solicitud._id,
                estado: 'pendiente'
            },
            {
                $set: {
                    estado: 'rechazada',
                    motivoRechazo: motivoRechazo,
                    fechaRespuesta: fechaRespuesta
                }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!solicitudActualizada) {
            throw new Error('No se pudo rechazar la solicitud');
        }

        let donacionActualizada = false;

        try {

            // Devuelve la donación al estado disponible.
            const resultado = await donaciones.updateOne(
                {
                    _id: solicitud.donacionId,
                    donanteId: solicitud.donanteId,
                    estado: 'solicitada'
                },
                {
                    $set: {
                        estado: 'disponible',
                        fechaActualizacion: fechaRespuesta
                    }
                }
            );

            if (resultado.modifiedCount !== 1) {
                throw new Error('No se pudo actualizar la donación');
            }

            donacionActualizada = true;

            // Registra el cambio en el historial.
            await historialEstadoService.registrarCambio({
                donacionId: solicitud.donacionId,
                estadoAnterior: 'solicitada',
                estadoNuevo: 'disponible',
                usuarioId: usuarioId,
                observacion: 'Solicitud rechazada por el donante'
            });

            return solicitudActualizada;

        } catch (error) {

            // Intenta revertir las operaciones realizadas.
            try {

                let revertirSolicitud = true;

                if (donacionActualizada) {

                    const reversion = await donaciones.updateOne(
                        {
                            _id: solicitud.donacionId,
                            estado: 'disponible',
                            fechaActualizacion: fechaRespuesta
                        },
                        {
                            $set: {
                                estado: 'solicitada',
                                fechaActualizacion: new Date()
                            }
                        }
                    );

                    revertirSolicitud = reversion.modifiedCount === 1;
                }

                if (revertirSolicitud) {

                    await Solicitud.updateOne(
                        {
                            _id: solicitud._id,
                            estado: 'rechazada',
                            fechaRespuesta: fechaRespuesta
                        },
                        {
                            $set: {
                                estado: 'pendiente',
                                motivoRechazo: solicitud.motivoRechazo,
                                fechaRespuesta: solicitud.fechaRespuesta
                            }
                        },
                        {
                            runValidators: true
                        }
                    );

                } else {

                    console.error(
                        'No se pudo revertir el rechazo de forma segura'
                    );
                }

            } catch (errorReversion) {

                console.error(
                    'Error al revertir el rechazo:',
                    errorReversion.message
                );
            }

            throw error;
        }
    }

    // Cancela una solicitud de donación.
    async cancelar(id, usuarioId) {

        const donaciones = mongoose.connection.collection('donaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        // Verifica el usuario responsable de la cancelación.
        const usuario = await validarUsuarioResponsable(
            usuarioId,
            'organizacion'
        );

        // Comprueba que la solicitud pertenezca a la organización.
        const solicitud = await Solicitud.findOne({
            _id: id,
            organizacionId: usuario.organizacionId
        });

        if (!solicitud) {

            throw new Error('La solicitud no existe');
        }

        // Comprueba que la solicitud esté pendiente.
        if (solicitud.estado !== 'pendiente') {

            throw new Error(
                'Solo se pueden cancelar solicitudes pendientes'
            );
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: solicitud.donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Verifica el donante asociado a la solicitud.
        if (donacion.donanteId?.toString() !==
            solicitud.donanteId.toString()) {

            throw new Error(
                'El donante de la solicitud no coincide'
            );
        }

        // Comprueba el estado de la donación.
        if (donacion.estado !== 'solicitada') {
            throw new Error('La donación no está en estado solicitada');
        }

        const fechaCancelacion = new Date();

        // Actualiza el estado de la solicitud.
        const solicitudActualizada = await Solicitud.findOneAndUpdate(
            {
                _id: solicitud._id,
                estado: 'pendiente'
            },
            {
                $set: {
                    estado: 'cancelada'
                }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!solicitudActualizada) {
            throw new Error('No se pudo cancelar la solicitud');
        }

        let donacionActualizada = false;

        try {

            // Devuelve la donación al estado disponible.
            const resultado = await donaciones.updateOne(
                {
                    _id: solicitud.donacionId,
                    donanteId: solicitud.donanteId,
                    estado: 'solicitada'
                },
                {
                    $set: {
                        estado: 'disponible',
                        fechaActualizacion: fechaCancelacion
                    }
                }
            );

            if (resultado.modifiedCount !== 1) {
                throw new Error('No se pudo actualizar la donación');
            }

            donacionActualizada = true;

            // Registra el cambio en el historial.
            await historialEstadoService.registrarCambio({
                donacionId: solicitud.donacionId,
                estadoAnterior: 'solicitada',
                estadoNuevo: 'disponible',
                usuarioId: usuarioId,
                observacion: 'Solicitud cancelada por la organización'
            });

            return solicitudActualizada;

        } catch (error) {

            // Intenta revertir las operaciones realizadas.
            try {

                let revertirSolicitud = true;

                if (donacionActualizada) {

                    const reversion = await donaciones.updateOne(
                        {
                            _id: solicitud.donacionId,
                            estado: 'disponible',
                            fechaActualizacion: fechaCancelacion
                        },
                        {
                            $set: {
                                estado: 'solicitada',
                                fechaActualizacion: new Date()
                            }
                        }
                    );

                    revertirSolicitud = reversion.modifiedCount === 1;
                }

                if (revertirSolicitud) {

                    await Solicitud.updateOne(
                        {
                            _id: solicitud._id,
                            estado: 'cancelada'
                        },
                        {
                            $set: {
                                estado: 'pendiente'
                            }
                        },
                        {
                            runValidators: true
                        }
                    );

                } else {

                    console.error(
                        'No se pudo revertir la cancelación de forma segura'
                    );
                }

            } catch (errorReversion) {

                console.error(
                    'Error al revertir la cancelación:',
                    errorReversion.message
                );
            }

            throw error;
        }
    }

    // Inicia el proceso de entrega de una donación.
    async iniciarEntrega(id, usuarioId) {

        const donaciones = mongoose.connection.collection('donaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        // Verifica el usuario responsable de la entrega.
        await validarUsuarioResponsable(
            usuarioId,
            'donante'
        );

        // Comprueba que la solicitud pertenezca al donante.
        const solicitud = await Solicitud.findOne({
            _id: id,
            donanteId: usuarioId
        });

        if (!solicitud) {
            throw new Error('La solicitud no existe');
        }

        // Comprueba que la solicitud esté aceptada.
        if (solicitud.estado !== 'aceptada') {
            throw new Error('La solicitud debe estar aceptada');
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: solicitud.donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Verifica el propietario de la donación.
        if (donacion.donanteId?.toString() !== usuarioId.toString()) {
            throw new Error('El usuario no es propietario de la donación');
        }

        // Comprueba el estado de la donación.
        if (donacion.estado !== 'aceptada') {
            throw new Error('La donación no está en estado aceptada');
        }

        const fechaEntrega = new Date();

        // Actualiza el estado de la donación.
        const resultado = await donaciones.updateOne(
            {
                _id: solicitud.donacionId,
                donanteId: solicitud.donanteId,
                estado: 'aceptada'
            },
            {
                $set: {
                    estado: 'en_entrega',
                    fechaActualizacion: fechaEntrega
                }
            }
        );

        if (resultado.modifiedCount !== 1) {
            throw new Error('No se pudo iniciar la entrega');
        }

        try {

            // Registra el cambio en el historial.
            await historialEstadoService.registrarCambio({
                donacionId: solicitud.donacionId,
                estadoAnterior: 'aceptada',
                estadoNuevo: 'en_entrega',
                usuarioId: usuarioId,
                observacion: 'Entrega iniciada por el donante'
            });


        } catch (error) {

            // Intenta revertir el cambio de estado.
            try {

                const reversion = await donaciones.updateOne(
                    {
                        _id: solicitud.donacionId,
                        estado: 'en_entrega',
                        fechaActualizacion: fechaEntrega
                    },
                    {
                        $set: {
                            estado: 'aceptada',
                            fechaActualizacion: new Date()
                        }
                    }
                );

                if (reversion.modifiedCount !== 1) {
                    console.error(
                        'No se pudo revertir el inicio de la entrega'
                    );
                }

            } catch (errorReversion) {

                console.error(
                    'Error al revertir el inicio de la entrega:',
                    errorReversion.message
                );
            }

            throw error;
        }

        // Retorna la donación actualizada.
        return await donaciones.findOne({
            _id: solicitud.donacionId
        });
    }

    // Confirma la recepción de una donación.
    async confirmarEntrega(id, usuarioId) {

        const donaciones = mongoose.connection.collection('donaciones');

        // Valida los identificadores recibidos.
        if (!mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(usuarioId)) {

            throw new Error('Identificadores inválidos');
        }

        // Verifica el usuario que confirma la entrega.
        const usuario = await validarUsuarioResponsable(
            usuarioId,
            'organizacion'
        );

        // Comprueba que la solicitud pertenezca a la organización.
        const solicitud = await Solicitud.findOne({
            _id: id,
            organizacionId: usuario.organizacionId
        });

        if (!solicitud) {
            throw new Error('La solicitud no existe');
        }

        // Comprueba que la solicitud esté aceptada.
        if (solicitud.estado !== 'aceptada') {
            throw new Error('La solicitud debe estar aceptada');
        }

        // Comprueba que la donación exista.
        const donacion = await donaciones.findOne({
            _id: solicitud.donacionId
        });

        if (!donacion) {
            throw new Error('La donación no existe');
        }

        // Verifica el donante asociado a la solicitud.
        if (donacion.donanteId?.toString() !==
            solicitud.donanteId.toString()) {

            throw new Error('El donante de la solicitud no coincide');
        }

        // Comprueba el estado de la donación.
        if (donacion.estado !== 'en_entrega') {
            throw new Error('La donación no está en proceso de entrega');
        }

        const fechaConfirmacion = new Date();

        // Actualiza el estado de la donación.
        const resultado = await donaciones.updateOne(
            {
                _id: solicitud.donacionId,
                donanteId: solicitud.donanteId,
                estado: 'en_entrega'
            },
            {
                $set: {
                    estado: 'entregada',
                    fechaActualizacion: fechaConfirmacion
                }
            }
        );

        if (resultado.modifiedCount !== 1) {
            throw new Error('No se pudo confirmar la entrega');
        }

        try {

            // Registra el cambio en el historial.
            await historialEstadoService.registrarCambio({
                donacionId: solicitud.donacionId,
                estadoAnterior: 'en_entrega',
                estadoNuevo: 'entregada',
                usuarioId: usuarioId,
                observacion: 'Entrega confirmada por la organización'
            });

        } catch (error) {

            // Intenta revertir el cambio de estado.
            try {

                const reversion = await donaciones.updateOne(
                    {
                        _id: solicitud.donacionId,
                        estado: 'entregada',
                        fechaActualizacion: fechaConfirmacion
                    },
                    {
                        $set: {
                            estado: 'en_entrega',
                            fechaActualizacion: new Date()
                        }
                    }
                );

                if (reversion.modifiedCount !== 1) {
                    console.error(
                        'No se pudo revertir la confirmación de entrega'
                    );
                }

            } catch (errorReversion) {

                console.error(
                    'Error al revertir la confirmación:',
                    errorReversion.message
                );
            }

            throw error;
        }

        // Retorna la donación actualizada.
        return await donaciones.findOne({
            _id: solicitud.donacionId
        });
    }
}

// Exporta una instancia del servicio.
module.exports = new SolicitudService();