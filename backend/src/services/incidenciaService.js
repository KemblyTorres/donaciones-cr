
const Incidencia = require('../models/incidencia');

// Registrar una incidencia
const crearIncidencia = async (datos, usuarioId) => {
    const { donacionId, tipo, descripcion } = datos;

    if (!tipo || !descripcion) {
        throw new Error('El tipo y la descripción son obligatorios');
    }

    const nuevaIncidencia = new Incidencia({
        reportadoPorId: usuarioId,
        donacionId: donacionId || null,
        tipo,
        descripcion,
        estado: 'abierta'
    });

    await nuevaIncidencia.save();

    return nuevaIncidencia;
};

// Consultar todas las incidencias
const consultarIncidencias = async () => {
    return await Incidencia.find()
        .populate('reportadoPorId', 'nombre correo')
        .populate('atendidaPorId', 'nombre correo');
};

// Consultar incidencia por ID
const consultarIncidenciaPorId = async (id) => {
    const incidencia = await Incidencia.findById(id)
        .populate('reportadoPorId', 'nombre correo')
        .populate('atendidaPorId', 'nombre correo');

    if (!incidencia) {
        throw new Error('La incidencia no existe');
    }

    return incidencia;
};

// Actualizar el estado y respuesta de una incidencia
const atenderIncidencia = async (id, datos, administradorId) => {
    const incidencia = await Incidencia.findById(id);

    if (!incidencia) {
        throw new Error('La incidencia no existe');
    }

    const { estado, respuestaAdmin } = datos;

    if (!['abierta', 'en_proceso', 'resuelta'].includes(estado)) {
        throw new Error('El estado de la incidencia no es válido');
    }

    incidencia.estado = estado;
    incidencia.respuestaAdmin = respuestaAdmin || null;
    incidencia.atendidaPorId = administradorId;

    if (estado === 'resuelta') {
        incidencia.fechaResolucion = new Date();
    } else {
        incidencia.fechaResolucion = null;
    }

    await incidencia.save();

    return incidencia;
};

module.exports = {
    crearIncidencia,
    consultarIncidencias,
    consultarIncidenciaPorId,
    atenderIncidencia
};
