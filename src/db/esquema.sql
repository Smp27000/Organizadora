-- Esquema de la base de datos auth_db (ejecutar en Supabase -> SQL Editor).

-- Cuentas que inician sesion (NO son las personas registradas de srv-gestion).
CREATE TABLE usuarios (
  id             UUID         PRIMARY KEY,
  correo         VARCHAR(254) NOT NULL UNIQUE CHECK (correo = lower(correo)),
  nombre         VARCHAR(100) NOT NULL,
  password_hash  VARCHAR(255),
  verificado     BOOLEAN      NOT NULL DEFAULT FALSE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Codigos y enlaces de verificacion (se guardan hasheados, de un solo uso).
CREATE TABLE verificaciones (
  id          SERIAL      PRIMARY KEY,
  usuario_id  UUID        NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo        VARCHAR(6)  NOT NULL CHECK (tipo IN ('codigo','enlace')),
  token_hash  CHAR(64)    NOT NULL,
  intentos    SMALLINT    NOT NULL DEFAULT 0 CHECK (intentos BETWEEN 0 AND 5),
  expira_en   TIMESTAMPTZ NOT NULL,
  usado_en    TIMESTAMPTZ,
  anulado_en  TIMESTAMPTZ,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Identidades de Google y Facebook vinculadas a una cuenta.
CREATE TABLE identidades_oauth (
  id            SERIAL       PRIMARY KEY,
  usuario_id    UUID         NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  proveedor     VARCHAR(8)   NOT NULL CHECK (proveedor IN ('google','facebook')),
  proveedor_id  VARCHAR(255) NOT NULL,
  UNIQUE (proveedor, proveedor_id),
  UNIQUE (usuario_id, proveedor)
);

-- Estados (state) del flujo OAuth: un solo uso y con vencimiento.
CREATE TABLE oauth_states (
  state_hash  CHAR(64)    PRIMARY KEY,
  proveedor   VARCHAR(8)  NOT NULL CHECK (proveedor IN ('google','facebook')),
  expira_en   TIMESTAMPTZ NOT NULL
);

-- Codigos de un solo uso con los que el callback entrega el JWT al cliente.
CREATE TABLE codigos_intercambio (
  codigo_hash  CHAR(64)    PRIMARY KEY,
  usuario_id   UUID        NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_en    TIMESTAMPTZ NOT NULL,
  usado_en     TIMESTAMPTZ
);
