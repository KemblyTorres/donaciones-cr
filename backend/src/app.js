
// src/app.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(cors());
app.use(bodyParser.json());

// Frontend: el backend muestra la carpeta frontend/
app.use(express.static(path.join(__dirname, '../../frontend')));

// Rutas de cada módulo
app.use('/api', require('./routes/accesoRoutes'));          // Gabriel
app.use('/api', require('./routes/categoriaRoutes'));       // Gabriel
app.use('/api', require('./routes/organizacionRoutes'));    // Gabriel
app.use('/api', require('./routes/incidenciaRoutes'));      // Gabriel

app.use('/api', require('./routes/donacionRoutes'));        // Génesis
//app.use('/api', require('./routes/solicitudRoutes'));       // Joshua
app.use('/api', require('./routes/comunicacionRoutes'));    // Kembly

// Ruta de prueba para comprobar que el servidor funciona
app.get('/api/salud', (req, res) => {
  res.json({ mensaje: 'API donaciones_cr funcionando' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
