
const Categoria = require('../models/categoria');

// Crear una categoría
const crearCategoria = async (datos) => {

    const { nombre, descripcion } = datos;

    if (!nombre) {
        throw new Error('El nombre de la categoría es obligatorio');
    }

    const existente = await Categoria.findOne({
        nombre: nombre.trim()
    });

    if (existente) {
        throw new Error('La categoría ya existe');
    }

    const nuevaCategoria = new Categoria({
        nombre: nombre.trim(),
        descripcion,
        activa: true
    });

    await nuevaCategoria.save();

    return nuevaCategoria;
};

// Consultar todas las categorías
const consultarCategorias = async () => {
    return await Categoria.find();
};

// Editar una categoría
const editarCategoria = async (id, datos) => {

    const categoria = await Categoria.findById(id);

    if (!categoria) {
        throw new Error('La categoría no existe');
    }

    if (datos.nombre !== undefined) {
        categoria.nombre = datos.nombre.trim();
    }

    if (datos.descripcion !== undefined) {
        categoria.descripcion = datos.descripcion;
    }

    await categoria.save();

    return categoria;
};

// Desactivar una categoría
const desactivarCategoria = async (id) => {

    const categoria = await Categoria.findById(id);

    if (!categoria) {
        throw new Error('La categoría no existe');
    }

    categoria.activa = false;

    await categoria.save();

    return categoria;
};

module.exports = {
    crearCategoria,
    consultarCategorias,
    editarCategoria,
    desactivarCategoria
};
