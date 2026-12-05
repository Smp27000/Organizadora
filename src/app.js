// Aqui se arma la aplicacion de Express: middlewares globales y rutas.
// Este servicio NO tiene base de datos: pide los datos a srv-gestion.
const express = require('express');
const cors = require('cors');

const rutasReportes = require('./rutas/reportes.rutas');
const manejadorErrores = require('./errores/manejadorErrores');
const AppError = require('./errores/AppError');

const app = express();

app.set('trust proxy', true);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Ruta de estado: sirve para comprobar que el servicio esta despierto.
app.get('/', (req, res) => {
  res.json({ servicio: 'srv-reportes', estado: 'ok' });
});

app.use('/api/reportes', rutasReportes);

app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));

// Middleware central de errores. Va SIEMPRE de ultimo.
app.use(manejadorErrores);

module.exports = app;
