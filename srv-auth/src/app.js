// Aqui se arma la aplicacion de Express: middlewares globales y rutas.
// No se abre el puerto aqui (eso lo hace index.js), para que Vercel pueda usar la app.
const express = require('express');
const cors = require('cors');

const rutasAuth = require('./rutas/auth.rutas');
const rutasOauth = require('./rutas/oauth.rutas');
const manejadorErrores = require('./errores/manejadorErrores');
const AppError = require('./errores/AppError');

const app = express();

// Detras de Vercel hay un proxy; esto permite leer bien la IP y el protocolo.
app.set('trust proxy', true);

app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Ruta de estado: sirve para comprobar que el servicio esta despierto.
app.get('/', (req, res) => {
  res.json({ servicio: 'srv-auth', estado: 'ok' });
});

// Rutas de autenticacion (todas cuelgan de /api/auth)
app.use('/api/auth', rutasAuth);
app.use('/api/auth', rutasOauth);

// Si ninguna ruta coincidio, es un 404 controlado.
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));

// Middleware central de errores. Va SIEMPRE de ultimo.
app.use(manejadorErrores);

module.exports = app;
