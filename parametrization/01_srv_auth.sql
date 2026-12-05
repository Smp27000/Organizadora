-- Esquema de autenticacion. Ejecutar en una base de desarrollo Supabase/PostgreSQL.
-- Los correos y proveedores de muestra son ficticios y usan el dominio reservado .invalid.
BEGIN;

CREATE SCHEMA IF NOT EXISTS srv_auth;
SET LOCAL search_path TO srv_auth, public;

CREATE TABLE IF NOT EXISTS usuarios (
  id             UUID         PRIMARY KEY,
  correo         VARCHAR(254) NOT NULL UNIQUE CHECK (correo = lower(correo)),
  nombre         VARCHAR(100) NOT NULL,
  password_hash  VARCHAR(255),
  verificado     BOOLEAN      NOT NULL DEFAULT FALSE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS verificaciones (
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

CREATE TABLE IF NOT EXISTS identidades_oauth (
  id            SERIAL       PRIMARY KEY,
  usuario_id    UUID         NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  proveedor     VARCHAR(8)   NOT NULL CHECK (proveedor IN ('google','facebook')),
  proveedor_id  VARCHAR(255) NOT NULL,
  UNIQUE (proveedor, proveedor_id),
  UNIQUE (usuario_id, proveedor)
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash  CHAR(64)    PRIMARY KEY,
  proveedor   VARCHAR(8)  NOT NULL CHECK (proveedor IN ('google','facebook')),
  expira_en   TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS codigos_intercambio (
  codigo_hash  CHAR(64)    PRIMARY KEY,
  usuario_id   UUID        NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_en    TIMESTAMPTZ NOT NULL,
  usado_en     TIMESTAMPTZ
);

-- Cuenta ficticia solo para demostrar la relacion OAuth. No tiene password_hash,
-- no permite iniciar sesion por contrasena y no corresponde a una cuenta real.
INSERT INTO usuarios (id, correo, nombre, password_hash, verificado)
SELECT '00000000-0000-4000-8000-000000000001',
       'demo.auth@ejemplo.invalid',
       'Cuenta OAuth ficticia',
       NULL,
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM usuarios WHERE correo = 'demo.auth@ejemplo.invalid'
);

INSERT INTO identidades_oauth (usuario_id, proveedor, proveedor_id)
SELECT id, 'google', 'identidad-google-ficticia-001'
FROM usuarios
WHERE correo = 'demo.auth@ejemplo.invalid'
ON CONFLICT DO NOTHING;

INSERT INTO usuarios (id, correo, nombre, password_hash, verificado)
SELECT '00000000-0000-4000-8000-000000000002',
       'demo.facebook@ejemplo.invalid',
       'Otra cuenta OAuth ficticia',
       NULL,
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM usuarios WHERE correo = 'demo.facebook@ejemplo.invalid'
);

INSERT INTO identidades_oauth (usuario_id, proveedor, proveedor_id)
SELECT id, 'facebook', 'identidad-facebook-ficticia-001'
FROM usuarios
WHERE correo = 'demo.facebook@ejemplo.invalid'
ON CONFLICT DO NOTHING;

COMMIT;
