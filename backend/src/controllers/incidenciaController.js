
const incidenciaService = require('../services/incidenciaService');

// Registrar una incidencia
const crearIncidencia = async (req, res) => {
    try {
        const incidencia = await incidenciaService.crearIncidencia(
            req.body,
            req.usuario.id
        );

        res.status(201).json({
            mensaje: 'Incidencia registrada correctamente',
            incidencia
        });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

// Consultar todas las incidencias
const consultarIncidencias = async (req, res) => {
    try {
        const incidencias = await incidenciaService.consultarIncidencias();

        res.status(200).json(incidencias);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Consultar incidencia por ID
const consultarIncidenciaPorId = async (req, res) => {
    try {
        const incidencia = await incidenciaService.consultarIncidenciaPorId(
            req.params.id
        );

        res.status(200).json(incidencia);
    } catch (error) {
        res.status(404).json({ mensaje: error.message });
    }
};

// Atender una incidencia
const atenderIncidencia = async (req, res) => {
    try {
        const incidencia = await incidenciaService.atenderIncidencia(
            req.params.id,
            req.body,
            req.usuario.id
        );

        res.status(200).json({
            mensaje: 'Incidencia actualizada correctamente',
            incidencia
        });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

module.exports = {
    crearIncidencia,
    consultarIncidencias,
    consultarIncidenciaPorId,
    atenderIncidencia
};
