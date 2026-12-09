// Servicio de perfiles sociales: reglas de negocio de los perfiles.
// La clave de un perfil es la pareja (red social, persona).
// Todo se acota por cuenta: solo se opera sobre personas propias.
const repo = require('../repositorios/perfilesSociales.repo');
const personasRepo = require('../repositorios/personas.repo');
const redesRepo = require('../repositorios/redesSociales.repo');
const AppError = require('../errores/AppError');

// Devuelve todos los perfiles de personas activas de la cuenta.
async function listar(idCuenta) {
  return repo.listar(idCuenta);
}

// Perfiles de una persona propia.
async function listarPorUsuario(idUsuario, idCuenta) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario, idCuenta);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  return repo.listarPorUsuario(idUsuario);
}

// Busca un perfil por su clave dentro de la cuenta. Si no existe, lanza 404.
async function obtener(idRedSocial, idUsuario, idCuenta) {
  const perfil = await repo.buscarPorClave(idRedSocial, idUsuario, idCuenta);
  if (!perfil) {
    throw new AppError(404, 'El perfil social no existe');
  }
  return perfil;
}

// Crea el perfil comprobando que la persona (propia) y la red existan,
// y que no haya ya un perfil de esa persona en esa red (409).
async function crear(idCuenta, { idRedSocial, idUsuario, urlPerfil }) {
  const persona = await personasRepo.buscarActivoPorId(idUsuario, idCuenta);
  if (!persona) {
    throw new AppError(404, 'La persona no existe o fue eliminada');
  }
  const red = await redesRepo.buscarPorId(idRedSocial);
  if (!red) {
    throw new AppError(404, 'La red social no existe');
  }
  const existente = await repo.buscarPorClave(idRedSocial, idUsuario, idCuenta);
  if (existente) {
    throw new AppError(409, 'Esa persona ya tiene un perfil en esa red social');
  }
  await repo.crear({ idRedSocial, idUsuario, urlPerfil });
  return obtener(idRedSocial, idUsuario, idCuenta);
}

// Actualiza la URL del perfil comprobando que exista en la cuenta.
async function actualizar(idRedSocial, idUsuario, idCuenta, datos) {
  await obtener(idRedSocial, idUsuario, idCuenta);
  await repo.actualizar(idRedSocial, idUsuario, datos);
  return obtener(idRedSocial, idUsuario, idCuenta);
}

// Elimina el perfil comprobando que exista en la cuenta.
async function eliminar(idRedSocial, idUsuario, idCuenta) {
  await obtener(idRedSocial, idUsuario, idCuenta);
  await repo.eliminar(idRedSocial, idUsuario);
}

module.exports = { listar, listarPorUsuario, obtener, crear, actualizar, eliminar };
