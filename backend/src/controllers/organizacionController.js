
const organizacionService = require('../services/organizacionService');

// Registrar organización
const crearOrganizacion = async (req, res) => {
    try {
        const organizacion = await organizacionService.crearOrganizacion(req.body);

        res.status(201).json({
            mensaje: 'Organización registrada correctamente',
            organizacion
        });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

// Consultar todas las organizaciones
const consultarOrganizaciones = async (req, res) => {
    try {
        const organizaciones = await organizacionService.consultarOrganizaciones();

        res.status(200).json(organizaciones);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Consultar organización por ID
const consultarOrganizacionPorId = async (req, res) => {
    try {
        const organizacion = await organizacionService.consultarOrganizacionPorId(req.params.id);

        res.status(200).json(organizacion);
    } catch (error) {
        res.status(404).json({ mensaje: error.message });
    }
};

// Verificar o rechazar organización
const actualizarVerificacion = async (req, res) => {
    try {
        const organizacion = await organizacionService.actualizarVerificacion(
            req.params.id,
            req.body.estadoVerificacion
        );

        res.status(200).json({
            mensaje: 'Estado de verificación actualizado correctamente',
            organizacion
        });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

module.exports = {
    crearOrganizacion,
    consultarOrganizaciones,
    consultarOrganizacionPorId,
    actualizarVerificacion
};
