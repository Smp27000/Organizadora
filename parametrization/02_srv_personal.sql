-- Esquema de gestion de personal. Usar en una base PostgreSQL/Supabase de desarrollo.
-- Todas las personas, telefonos y URLs de ejemplo son ficticios.
BEGIN;

CREATE SCHEMA IF NOT EXISTS srv_personal;
SET LOCAL search_path TO srv_personal, public;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario        SERIAL       PRIMARY KEY,
  nombre            VARCHAR(100) NOT NULL,
  apellido          VARCHAR(100) NOT NULL,
  fecha_nacimiento  DATE         NOT NULL CHECK (fecha_nacimiento <= CURRENT_DATE),
  ciudad            VARCHAR(100) NOT NULL,
  estado            SMALLINT     NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))
);

CREATE TABLE IF NOT EXISTS telefono (
  id_telefono  SERIAL      PRIMARY KEY,
  id_usuario   INTEGER     NOT NULL REFERENCES usuario(id_usuario),
  numero       VARCHAR(20) NOT NULL,
  tipo         VARCHAR(10) NOT NULL CHECK (tipo IN ('Celular', 'Fijo', 'Trabajo', 'Otro')),
  estado       SMALLINT    NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))
);

CREATE TABLE IF NOT EXISTS red_social (
  id_red_social  SERIAL      PRIMARY KEY,
  nombre         VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS perfil_social (
  id_red_social  INTEGER      NOT NULL REFERENCES red_social(id_red_social) ON DELETE RESTRICT,
  id_usuario     INTEGER      NOT NULL REFERENCES usuario(id_usuario),
  url_perfil     VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_red_social, id_usuario)
);

CREATE INDEX IF NOT EXISTS idx_telefono_usuario ON telefono(id_usuario);
CREATE INDEX IF NOT EXISTS idx_perfil_usuario ON perfil_social(id_usuario);

INSERT INTO red_social (nombre)
VALUES ('Facebook'), ('Instagram'), ('LinkedIn'), ('X')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO usuario (nombre, apellido, fecha_nacimiento, ciudad)
SELECT 'Ana', 'Ejemplo', DATE '1995-04-12', 'Medellin'
WHERE NOT EXISTS (
  SELECT 1 FROM usuario
  WHERE nombre = 'Ana' AND apellido = 'Ejemplo'
    AND fecha_nacimiento = DATE '1995-04-12' AND ciudad = 'Medellin'
);

INSERT INTO usuario (nombre, apellido, fecha_nacimiento, ciudad)
SELECT 'Luis', 'Demostracion', DATE '1992-09-08', 'Cali'
WHERE NOT EXISTS (
  SELECT 1 FROM usuario
  WHERE nombre = 'Luis' AND apellido = 'Demostracion'
    AND fecha_nacimiento = DATE '1992-09-08' AND ciudad = 'Cali'
);

INSERT INTO telefono (id_usuario, numero, tipo)
SELECT u.id_usuario, '3000000001', 'Celular'
FROM usuario u
WHERE u.nombre = 'Ana' AND u.apellido = 'Ejemplo'
  AND u.fecha_nacimiento = DATE '1995-04-12' AND u.ciudad = 'Medellin'
  AND NOT EXISTS (
    SELECT 1 FROM telefono t
    WHERE t.id_usuario = u.id_usuario AND t.numero = '3000000001'
  );

INSERT INTO telefono (id_usuario, numero, tipo)
SELECT u.id_usuario, '3000000002', 'Trabajo'
FROM usuario u
WHERE u.nombre = 'Luis' AND u.apellido = 'Demostracion'
  AND u.fecha_nacimiento = DATE '1992-09-08' AND u.ciudad = 'Cali'
  AND NOT EXISTS (
    SELECT 1 FROM telefono t
    WHERE t.id_usuario = u.id_usuario AND t.numero = '3000000002'
  );

INSERT INTO perfil_social (id_red_social, id_usuario, url_perfil)
SELECT r.id_red_social, u.id_usuario, 'https://example.invalid/ana-demo'
FROM red_social r
CROSS JOIN usuario u
WHERE r.nombre = 'LinkedIn'
  AND u.nombre = 'Ana' AND u.apellido = 'Ejemplo'
  AND u.fecha_nacimiento = DATE '1995-04-12' AND u.ciudad = 'Medellin'
ON CONFLICT (id_red_social, id_usuario) DO NOTHING;

INSERT INTO perfil_social (id_red_social, id_usuario, url_perfil)
SELECT r.id_red_social, u.id_usuario, 'https://example.invalid/luis-demo'
FROM red_social r
CROSS JOIN usuario u
WHERE r.nombre = 'X'
  AND u.nombre = 'Luis' AND u.apellido = 'Demostracion'
  AND u.fecha_nacimiento = DATE '1992-09-08' AND u.ciudad = 'Cali'
ON CONFLICT (id_red_social, id_usuario) DO NOTHING;

COMMIT;
