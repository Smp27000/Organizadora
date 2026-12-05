// Repositorio de los codigos de intercambio (con los que el callback entrega el JWT).
const pool = require('../db/pool');

async function crear({ codigoHash, usuarioId, expiraEn }) {
  await pool.query(
    `INSERT INTO codigos_intercambio (codigo_hash, usuario_id, expira_en)
     VALUES ($1, $2, $3)`,
    [codigoHash, usuarioId, expiraEn]
  );
}

// Un solo uso: se marca usado en la misma consulta y solo si no vencio.
async function consumir(codigoHash) {
  const { rows } = await pool.query(
    `UPDATE codigos_intercambio SET usado_en = now()
     WHERE codigo_hash = $1 AND usado_en IS NULL AND expira_en > now()
     RETURNING usuario_id`,
    [codigoHash]
  );
  return rows[0] || null;
}

module.exports = { crear, consumir };
