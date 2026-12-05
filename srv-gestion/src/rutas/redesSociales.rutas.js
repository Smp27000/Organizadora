// Rutas de redes sociales. Todas exigen token.
const express = require('express');
const autenticacion = require('../middlewares/autenticacion');
const validar = require('../middlewares/validar');
const esquemas = require('../esquemas/gestion.esquemas');
const controlador = require('../controladores/redesSociales.controlador');

const router = express.Router();

router.use(autenticacion);

router.get('/', controlador.listar);
router.post('/', validar(esquemas.redSocial), controlador.crear);
router.get('/:id', validar(esquemas.parametrosId, 'params'), controlador.obtener);
router.put(
  '/:id',
  validar(esquemas.parametrosId, 'params'),
  validar(esquemas.redSocial),
  controlador.actualizar
);
router.delete('/:id', validar(esquemas.parametrosId, 'params'), controlador.eliminar);

module.exports = router;
