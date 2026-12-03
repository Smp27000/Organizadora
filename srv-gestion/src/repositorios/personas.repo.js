// Repositorio de personas (tabla `usuario`). Solo aqui vive su SQL.
const pool = require('../db/pool');

// La edad NO se guarda: se calcula en el servidor a partir de la fecha de nacimiento.
const CAMPOS = `id_usuario, nombre, apellido,
       to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
       date_part('year', age(fecha_nacimiento))::int AS edad,
       ciudad`;

// Solo personas activas (estado = 1), ordenadas por apellido y nombre.
async function listarActivos() {
  const { rows } = await pool.query(
    `SELECT ${CAMPOS} FROM usuario WHERE estado = 1 ORDER BY apellido, nombre`
  );
  return rows;
}

// Una persona inexistente o inactiva devuelve null (el servicio responde 404).
async function buscarActivoPorId(id) {
  const { rows } = await pool.query(
    `SELECT ${CAMPOS} FROM usuario WHERE id_usuario = $1 AND estado = 1`,
    [id]
  );
  return rows[0] || null;
}

// Todas las personas activas con sus telefonos y perfiles, en una sola consulta.
// Es la que usa srv-reportes.
async function listarCompleto() {
  const { rows } = await pool.query(
    `SELECT u.id_usuario, u.nombre, u.apellido,
            to_char(u.fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
            date_part('year', age(u.fecha_nacimiento))::int AS edad,
            u.ciudad,
            COALESCE((SELECT json_agg(json_build_object('numero', t.numero, 'tipo', t.tipo, 'activo', t.estado = 1)
                                      ORDER BY t.id_telefono)
                      FROM telefono t WHERE t.id_usuario = u.id_usuario), '[]') AS telefonos,
            COALESCE((SELECT json_agg(json_build_object('red', r.nombre, 'url', p.url_perfil) ORDER BY r.nombre)
                      FROM perfil_social p JOIN red_social r USING (id_red_social)
                      WHERE p.id_usuario = u.id_usuario), '[]') AS perfiles
     FROM usuario u
     WHERE u.estado = 1
     ORDER BY u.apellido, u.nombre`
  );
  return rows;
}

async function crear({ nombre, apellido, fechaNacimiento, ciudad }) {
  const { rows } = await pool.query(
    `INSERT INTO usuario (nombre, apellido, fecha_nacimiento, ciudad)
     VALUES ($1, $2, $3, $4)
     RETURNING id_usuario`,
    [nombre, apellido, fechaNacimiento, ciudad]
  );
  return rows[0].id_usuario;
}

async function actualizar(id, { nombre, apellido, fechaNacimiento, ciudad }) {
  await pool.query(
    `UPDATE usuario
     SET nombre = $2, apellido = $3, fecha_nacimiento = $4, ciudad = $5
     WHERE id_usuario = $1 AND estado = 1`,
    [id, nombre, apellido, fechaNacimiento, ciudad]
  );
}

// El borrado de personas es logico: se cambia el estado a 0.
async function bajaLogica(id) {
  await pool.query('UPDATE usuario SET estado = 0 WHERE id_usuario = $1', [id]);
}

module.exports = {
  listarActivos,
  buscarActivoPorId,
  listarCompleto,
  crear,
  actualizar,
  bajaLogica,
};
