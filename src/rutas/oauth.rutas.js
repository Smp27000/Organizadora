// Rutas del flujo OAuth 2.0.
const express = require('express');

const envolver = require('../middlewares/envolver');
const validar = require('../middlewares/validar');
const esquemas = require('../esquemas/auth.esquemas');
const controlador = require('../controladores/oauth.controlador');

const router = express.Router();

// Google
router.get('/google', envolver(controlador.iniciarGoogle));
router.get('/google/callback', envolver(controlador.callbackGoogle));

// Facebook
router.get('/facebook', envolver(controlador.iniciarFacebook));
router.get('/facebook/callback', envolver(controlador.callbackFacebook));

// Entrega del codigo de un solo uso y su canje por el JWT
router.get('/oauth/resultado', controlador.resultado);
router.post('/oauth/canje', validar(esquemas.canje), envolver(controlador.canjear));
router.post('/oauth/token', validar(esquemas.canje), envolver(controlador.canjear));

module.exports = router;
