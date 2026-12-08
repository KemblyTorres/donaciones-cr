const mongoose = require('mongoose');

// Establece la conexión con MongoDB.
const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Conexión a MongoDB exitosa');
    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message);

        process.exit(1);
    }
};

// Exporta la función de conexión.
module.exports = conectarDB;