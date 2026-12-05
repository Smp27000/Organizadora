// Aqui se arma la aplicacion de Express: middlewares globales y rutas.
// Todos los endpoints de este servicio exigen token.
const express = require('express');
const cors = require('cors');

const rutasUsuarios = require('./rutas/usuarios.rutas');
const rutasTelefonos = require('./rutas/telefonos.rutas');
const rutasRedesSociales = require('./rutas/redesSociales.rutas');
const rutasPerfilesSociales = require('./rutas/perfilesSociales.rutas');
const manejadorErrores = require('./errores/manejadorErrores');
const AppError = require('./errores/AppError');

const app = express();

app.set('trust proxy', true);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Ruta de estado: sirve para comprobar que el servicio esta despierto.
app.get('/', (req, res) => {
  res.json({ servicio: 'srv-gestion', estado: 'ok' });
});

// Cada router aplica su propio middleware de autenticacion.
app.use('/api/usuarios', rutasUsuarios);
app.use('/api/telefonos', rutasTelefonos);
app.use('/api/redes-sociales', rutasRedesSociales);
app.use('/api/perfiles-sociales', rutasPerfilesSociales);

app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));

// Middleware central de errores. Va SIEMPRE de ultimo.
app.use(manejadorErrores);

module.exports = app;
