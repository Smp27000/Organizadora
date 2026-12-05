// Rutas de reportes. Todas exigen token.
const express = require('express');
const autenticacion = require('../middlewares/autenticacion');
const controlador = require('../controladores/reportes.controlador');

const router = express.Router();

router.use(autenticacion);

// Genera y descarga el PDF con el listado de personas.
router.get('/personas', controlador.personasPdf);

module.exports = router;
