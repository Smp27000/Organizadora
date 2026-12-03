// Rutas de telefonos. Todas exigen token.
const express = require('express');
const autenticacion = require('../middlewares/autenticacion');
const validar = require('../middlewares/validar');
const esquemas = require('../esquemas/gestion.esquemas');
const controlador = require('../controladores/telefonos.controlador');

const router = express.Router();

router.use(autenticacion);

router.get('/', controlador.listar);
router.get('/usuario/:usuarioId', validar(esquemas.parametrosUsuario, 'params'), controlador.listarPorUsuario);
router.post('/', validar(esquemas.telefono), controlador.crear);
router.get('/:id', validar(esquemas.parametrosId, 'params'), controlador.obtener);
router.put(
  '/:id',
  validar(esquemas.parametrosId, 'params'),
  validar(esquemas.telefonoActualizar),
  controlador.actualizar
);
router.delete('/:id', validar(esquemas.parametrosId, 'params'), controlador.eliminar);

module.exports = router;
