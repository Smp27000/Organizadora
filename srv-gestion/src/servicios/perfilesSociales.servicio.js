// Servicio de perfiles sociales: reglas de negocio de los perfiles.
// La clave de un perfil es la pareja (red social, persona).
const repo = require('../repositorios/perfilesSociales.repo');
const personasRepo = require('../repositorios/personas.repo');
const redesRepo = require('../repositorios/redesSociales.repo');
const AppError = require('../errores/AppError');

// Devuelve todos los perfiles de personas activas.
async function listar() {
  return repo.listar();
}

// Perfiles de una persona concreta.
async function listarPorUsuario(idUsuario) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  return repo.listarPorUsuario(idUsuario);
}

// Busca un perfil por su clave. Si no existe, lanza 404.
async function obtener(idRedSocial, idUsuario) {
  const perfil = await repo.buscarPorClave(idRedSocial, idUsuario);
  if (!perfil) {
    throw new AppError(404, 'El perfil social no existe');
  }
  return perfil;
}

// Crea el perfil comprobando que la persona y la red existan,
// y que no haya ya un perfil de esa persona en esa red (409).
async function crear({ idRedSocial, idUsuario, urlPerfil }) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  const red = await redesRepo.buscarPorId(idRedSocial);
  if (!red) {
    throw new AppError(404, 'La red social no existe');
  }
  const existente = await repo.buscarPorClave(idRedSocial, idUsuario);
  if (existente) {
    throw new AppError(409, 'Esa persona ya tiene un perfil en esa red social');
  }
  await repo.crear({ idRedSocial, idUsuario, urlPerfil });
  return obtener(idRedSocial, idUsuario);
}

// Actualiza la URL del perfil comprobando que exista.
async function actualizar(idRedSocial, idUsuario, datos) {
  await obtener(idRedSocial, idUsuario);
  await repo.actualizar(idRedSocial, idUsuario, datos);
  return obtener(idRedSocial, idUsuario);
}

// Elimina el perfil comprobando que exista.
async function eliminar(idRedSocial, idUsuario) {
  await obtener(idRedSocial, idUsuario);
  await repo.eliminar(idRedSocial, idUsuario);
}

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
