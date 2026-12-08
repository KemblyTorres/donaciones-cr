
const categoriaService = require('../services/categoriaService');

// Crear categoría
const crearCategoria = async (req, res) => {
    try {
        const categoria = await categoriaService.crearCategoria(req.body);

        return res.status(201).json({
            mensaje: 'Categoría creada correctamente',
            categoria
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'La categoría ya existe'
            });
        }

        return res.status(400).json({
            mensaje: error.message
        });
    }
};

// Consultar categorías
const consultarCategorias = async (req, res) => {
    try {
        const categorias = await categoriaService.consultarCategorias();

        return res.status(200).json(categorias);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al consultar categorías'
        });
    }
};

// Editar categoría
const editarCategoria = async (req, res) => {
    try {
        const categoria = await categoriaService.editarCategoria(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            mensaje: 'Categoría actualizada correctamente',
            categoria
        });

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
};

// Desactivar categoría
const desactivarCategoria = async (req, res) => {
    try {
        const categoria = await categoriaService.desactivarCategoria(
            req.params.id
        );

        return res.status(200).json({
            mensaje: 'Categoría desactivada correctamente',
            categoria
        });

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
};

module.exports = {
    crearCategoria,
    consultarCategorias,
    editarCategoria,
    desactivarCategoria
};
