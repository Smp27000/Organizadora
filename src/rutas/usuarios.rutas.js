// Rutas de personas. Todas exigen token (autenticacion).
const express = require('express');
const autenticacion = require('../middlewares/autenticacion');
const validar = require('../middlewares/validar');
const esquemas = require('../esquemas/gestion.esquemas');
const controlador = require('../controladores/personas.controlador');

const router = express.Router();

router.use(autenticacion);

router.get('/', controlador.listar);
// La ruta /completo va ANTES de /:id para que no la capture el parametro.
router.get('/completo', controlador.listarCompleto);
router.post('/', validar(esquemas.persona), controlador.crear);
router.get('/:id', validar(esquemas.parametrosId, 'params'), controlador.obtener);
router.put(
  '/:id',
  validar(esquemas.parametrosId, 'params'),
  validar(esquemas.persona),
  controlador.actualizar
);
router.delete('/:id', validar(esquemas.parametrosId, 'params'), controlador.eliminar);

module.exports = router;
