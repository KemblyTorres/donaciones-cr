require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const conectarDB = require('./config/db');

// Importación de las rutas del módulo de solicitudes.
const familiaBeneficiariaRoutes = require(
    './routes/familiaBeneficiariaRoutes'
);

const historialEstadoRoutes = require(
    './routes/historialEstadoRoutes'
);

const solicitudRoutes = require(
    './routes/solicitudRoutes'
);

const app = express();

// Configuración de los middlewares.
app.use(cors());
app.use(express.json());

// Frontend: el backend muestra la carpeta frontend.
app.use(express.static(
    path.join(__dirname, '../../frontend')
));

// Módulo de acceso y administración - Gabriel.
app.use('/api', require('./routes/accesoRoutes'));
app.use('/api', require('./routes/categoriaRoutes'));
app.use('/api', require('./routes/organizacionRoutes'));
app.use('/api', require('./routes/incidenciaRoutes'));

// Módulo de donaciones - Génesis.
app.use('/api', require('./routes/donacionRoutes'));

// Módulo de solicitudes y entregas - Joshua.
if (process.env.PRUEBAS_LOCALES === 'true') {

    app.use('/api/familias', familiaBeneficiariaRoutes);
    app.use('/api/historial', historialEstadoRoutes);
    app.use('/api/solicitudes', solicitudRoutes);

    console.log('Rutas de pruebas locales habilitadas');
}

// Módulo de comunicación - Kembly.
app.use('/api', require('./routes/comunicacionRoutes'));

// Ruta de prueba para comprobar el servidor.
app.get('/api/salud', (req, res) => {

    res.json({
        mensaje: 'API donaciones_cr funcionando'
    });
});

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