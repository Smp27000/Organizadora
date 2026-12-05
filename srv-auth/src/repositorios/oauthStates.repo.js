// Repositorio de los `state` del flujo OAuth (un solo uso y con vencimiento).
const pool = require('../db/pool');

async function crear({ stateHash, proveedor, expiraEn }) {
  await pool.query(
    'INSERT INTO oauth_states (state_hash, proveedor, expira_en) VALUES ($1, $2, $3)',
    [stateHash, proveedor, expiraEn]
  );
}

// Se borra al consumirlo: asi solo puede usarse una vez y solo si no vencio.
async function consumir(stateHash, proveedor) {
  const { rows } = await pool.query(
    `DELETE FROM oauth_states
     WHERE state_hash = $1 AND proveedor = $2 AND expira_en > now()
     RETURNING state_hash`,
    [stateHash, proveedor]
  );
  return rows[0] || null;
}

module.exports = { crear, consumir };
