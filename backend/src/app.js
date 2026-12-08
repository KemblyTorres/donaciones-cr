const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const conectarDB = require('./config/db');

// Carga las variables de entorno.
dotenv.config();

// Inicializa la aplicación Express.
const app = express();

// Configura los middlewares.
app.use(cors());
app.use(express.json());

// Define una ruta inicial de prueba.
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API de Donaciones CR funcionando correctamente'
    });
});

// Obtiene el puerto del servidor.
const PORT = process.env.PORT || 5000;

// Conecta la base de datos e inicia el servidor.
conectarDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en el puerto ${PORT}`);
    });
});