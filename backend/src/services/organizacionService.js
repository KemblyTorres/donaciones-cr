
const Organizacion = require('../models/organizacion');

// Registrar una organización
const crearOrganizacion = async (datos) => {
    const {
        nombre,
        cedulaJuridica,
        descripcion,
        provincia,
        canton,
        direccion,
        representante
    } = datos;

    if (!nombre || !cedulaJuridica || !provincia || !canton || !representante) {
        throw new Error('Faltan datos obligatorios de la organización');
    }

    const existente = await Organizacion.findOne({ cedulaJuridica });

    if (existente) {
        throw new Error('Ya existe una organización con esa cédula jurídica');
    }

    const nuevaOrganizacion = new Organizacion({
        nombre,
        cedulaJuridica,
        descripcion,
        provincia,
        canton,
        direccion,
        representante,
        estadoVerificacion: 'pendiente'
    });

    await nuevaOrganizacion.save();

    return nuevaOrganizacion;
};

// Consultar todas las organizaciones
const consultarOrganizaciones = async () => {
    return await Organizacion.find();
};

// Consultar una organización por ID
const consultarOrganizacionPorId = async (id) => {
    const organizacion = await Organizacion.findById(id);

    if (!organizacion) {
        throw new Error('La organización no existe');
    }

    return organizacion;
};

// Verificar o rechazar una organización
const actualizarVerificacion = async (id, estado) => {
    if (!['verificada', 'rechazada'].includes(estado)) {
        throw new Error('El estado de verificación no es válido');
    }

    const organizacion = await Organizacion.findById(id);

    if (!organizacion) {
        throw new Error('La organización no existe');
    }

    organizacion.estadoVerificacion = estado;

    await organizacion.save();

    return organizacion;
};

module.exports = {
    crearOrganizacion,
    consultarOrganizaciones,
    consultarOrganizacionPorId,
    actualizarVerificacion
};
