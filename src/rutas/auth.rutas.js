// Rutas de autenticacion con correo y contrasena.
const express = require('express');

const envolver = require('../middlewares/envolver');
const validar = require('../middlewares/validar');
const autenticar = require('../middlewares/autenticacion');
const esquemas = require('../esquemas/auth.esquemas');
const controlador = require('../controladores/auth.controlador');

const router = express.Router();

router.post('/registro', validar(esquemas.registro), envolver(controlador.registro));
router.post('/verificar', validar(esquemas.verificar), envolver(controlador.verificar));
router.post('/reenviar', validar(esquemas.reenviar), envolver(controlador.reenviar));
router.post('/reenviar-verificacion', validar(esquemas.reenviar), envolver(controlador.reenviar));
router.post('/login', validar(esquemas.login), envolver(controlador.login));
router.get('/perfil', autenticar, controlador.perfil);

module.exports = router;
