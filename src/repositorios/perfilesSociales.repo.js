// Repositorio de perfiles sociales.
const pool = require('../db/pool');

const SELECT_BASE = `
  SELECT p.id_red_social, r.nombre AS red, p.id_usuario,
         u.nombre, u.apellido, p.url_perfil
  FROM perfil_social p
  JOIN red_social r ON r.id_red_social = p.id_red_social
  JOIN usuario u ON u.id_usuario = p.id_usuario
`;

async function listar(idCuenta) {
  const { rows } = await pool.query(
    `${SELECT_BASE} WHERE u.estado = 1 AND u.id_cuenta = $1 ORDER BY r.nombre, u.apellido, u.nombre`,
    [idCuenta]
  );
  return rows;
}

async function listarPorUsuario(idUsuario) {
  const { rows } = await pool.query(
    `${SELECT_BASE} WHERE p.id_usuario = $1 ORDER BY r.nombre`,
    [idUsuario]
  );
  return rows;
}

// La clave del perfil es (red social, persona). Se acota por cuenta: un perfil
// de otra cuenta devuelve null (el servicio responde 404).
async function buscarPorClave(idRedSocial, idUsuario, idCuenta) {
  const { rows } = await pool.query(
    `${SELECT_BASE} WHERE p.id_red_social = $1 AND p.id_usuario = $2 AND u.id_cuenta = $3`,
    [idRedSocial, idUsuario, idCuenta]
  );
  return rows[0] || null;
}

async function crear({ idRedSocial, idUsuario, urlPerfil }) {
  await pool.query(
    `INSERT INTO perfil_social (id_red_social, id_usuario, url_perfil)
     VALUES ($1, $2, $3)`,
    [idRedSocial, idUsuario, urlPerfil]
  );
}

async function actualizar(idRedSocial, idUsuario, { urlPerfil }) {
  await pool.query(
    `UPDATE perfil_social SET url_perfil = $3
     WHERE id_red_social = $1 AND id_usuario = $2`,
    [idRedSocial, idUsuario, urlPerfil]
  );
}

async function eliminar(idRedSocial, idUsuario) {
  await pool.query(
    'DELETE FROM perfil_social WHERE id_red_social = $1 AND id_usuario = $2',
    [idRedSocial, idUsuario]
  );
}

module.exports = {
  listar,
  listarPorUsuario,
  buscarPorClave,
  crear,
  actualizar,
  eliminar,
};
