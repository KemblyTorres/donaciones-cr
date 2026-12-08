const mongoose = require('mongoose');

// Establece la conexión con MongoDB.
const conectarDB = async () => {
    try {
        const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

        if (!uri) {
            throw new Error('No se ha configurado la URI de MongoDB');
        }

        const opciones = {};

        if (process.env.MONGO_USER) {
            opciones.user = process.env.MONGO_USER;
        }

        if (process.env.MONGO_PASS) {
            opciones.pass = process.env.MONGO_PASS;
        }

        if (process.env.MONGO_AUTH_SOURCE) {
            opciones.authSource = process.env.MONGO_AUTH_SOURCE;
        }

        await mongoose.connect(uri, opciones);

        console.log('Conexión a MongoDB exitosa');

    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message);

        process.exit(1);
    }
};

// Exporta la función de conexión.
module.exports = conectarDB;