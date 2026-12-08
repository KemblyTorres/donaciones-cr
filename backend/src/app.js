const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const conectarDB = require('./config/db');

// Importación de las rutas.
const familiaBeneficiariaRoutes = require(
    './routes/familiaBeneficiariaRoutes'
);

const historialEstadoRoutes = require(
    './routes/historialEstadoRoutes'
);

const solicitudRoutes = require(
    './routes/solicitudRoutes'
);

// Configuración de las variables de entorno.
dotenv.config();

const app = express();

// Configuración de los middlewares.
app.use(cors());
app.use(express.json());

// Ruta principal.
app.get('/', (req, res) => {

    res.json({
        mensaje: 'API de Donaciones CR funcionando correctamente'
    });
});

if (process.env.PRUEBAS_LOCALES === 'true') {

    app.use('/api/familias', familiaBeneficiariaRoutes);
    app.use('/api/historial', historialEstadoRoutes);
    app.use('/api/solicitudes', solicitudRoutes);

    console.log('Rutas de pruebas locales habilitadas');
}

// Configuración del puerto.
const PORT = process.env.PORT || 5000;

// Conexión con MongoDB e inicio del servidor.
conectarDB().then(() => {

    app.listen(PORT, '127.0.0.1', () => {

        console.log(
            `Servidor ejecutándose en el puerto ${PORT}`
        );
    });
});