// Rutas de perfiles sociales. La clave es (red social, persona). Todas exigen token.
const express = require('express');
const autenticacion = require('../middlewares/autenticacion');
const validar = require('../middlewares/validar');
const esquemas = require('../esquemas/gestion.esquemas');
const controlador = require('../controladores/perfilesSociales.controlador');

const router = express.Router();

router.use(autenticacion);

router.get('/', controlador.listar);
// /usuario/:usuarioId va ANTES de /:redSocialId/:usuarioId.
router.get('/usuario/:usuarioId', validar(esquemas.parametrosUsuario, 'params'), controlador.listarPorUsuario);
router.post('/', validar(esquemas.perfilSocial), controlador.crear);
router.get(
  '/:redSocialId/:usuarioId',
  validar(esquemas.parametrosPerfil, 'params'),
  controlador.obtener
);
router.put(
  '/:redSocialId/:usuarioId',
  validar(esquemas.parametrosPerfil, 'params'),
  validar(esquemas.perfilSocialActualizar),
  controlador.actualizar
);
router.delete(
  '/:redSocialId/:usuarioId',
  validar(esquemas.parametrosPerfil, 'params'),
  controlador.eliminar
);

module.exports = router;
