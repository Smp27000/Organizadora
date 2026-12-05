// Repositorio de verificaciones (codigos y enlaces). Solo aqui vive su SQL.
const pool = require('../db/pool');

// Anula todas las verificaciones pendientes de una cuenta (el reenvio anula la anterior).
async function anularPendientes(usuarioId) {
  await pool.query(
    `UPDATE verificaciones SET anulado_en = now()
     WHERE usuario_id = $1 AND usado_en IS NULL AND anulado_en IS NULL`,
    [usuarioId]
  );
}

async function crear({ usuarioId, tipo, tokenHash, expiraEn }) {
  const { rows } = await pool.query(
    `INSERT INTO verificaciones (usuario_id, tipo, token_hash, expira_en)
     VALUES ($1, $2, $3, $4)
     RETURNING id, tipo, intentos, expira_en`,
    [usuarioId, tipo, tokenHash, expiraEn]
  );
  return rows[0];
}

// Busca la verificacion activa mas reciente de una cuenta (para contar intentos).
async function buscarActivaPorUsuario(usuarioId, tipo) {
  const { rows } = await pool.query(
    `SELECT * FROM verificaciones
     WHERE usuario_id = $1 AND tipo = $2 AND usado_en IS NULL AND anulado_en IS NULL
     ORDER BY creado_en DESC
     LIMIT 1`,
    [usuarioId, tipo]
  );
  return rows[0] || null;
}

// Busca por hash (se usa para enlaces, donde el token viene en la URL).
async function buscarActivaPorHash(tokenHash) {
  const { rows } = await pool.query(
    `SELECT * FROM verificaciones
     WHERE token_hash = $1 AND usado_en IS NULL AND anulado_en IS NULL
     ORDER BY creado_en DESC
     LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
}

async function incrementarIntentos(id) {
  const { rows } = await pool.query(
    'UPDATE verificaciones SET intentos = intentos + 1 WHERE id = $1 RETURNING intentos',
    [id]
  );
  return rows[0] ? rows[0].intentos : 0;
}

async function marcarUsado(id) {
  await pool.query('UPDATE verificaciones SET usado_en = now() WHERE id = $1', [id]);
}

async function anular(id) {
  await pool.query('UPDATE verificaciones SET anulado_en = now() WHERE id = $1', [id]);
}

module.exports = {
  anularPendientes,
  crear,
  buscarActivaPorUsuario,
  buscarActivaPorHash,
  incrementarIntentos,
  marcarUsado,
  anular,
};
