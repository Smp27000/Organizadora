-- Esquema de la base de datos personal_db (ejecutar en Supabase -> SQL Editor).

-- Personas registradas (NO son las cuentas que inician sesion).
CREATE TABLE usuario (
  id_usuario        SERIAL       PRIMARY KEY,
  nombre            VARCHAR(100) NOT NULL,
  apellido          VARCHAR(100) NOT NULL,
  fecha_nacimiento  DATE         NOT NULL CHECK (fecha_nacimiento <= CURRENT_DATE),
  ciudad            VARCHAR(100) NOT NULL,
  estado            SMALLINT     NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))  -- 0 = borrado
);

CREATE TABLE telefono (
  id_telefono  SERIAL      PRIMARY KEY,
  id_usuario   INTEGER     NOT NULL REFERENCES usuario(id_usuario),
  numero       VARCHAR(20) NOT NULL,
  tipo         VARCHAR(10) NOT NULL CHECK (tipo IN ('Celular', 'Fijo', 'Trabajo', 'Otro')),
  estado       SMALLINT    NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))  -- 1 = activo
);

CREATE TABLE red_social (
  id_red_social  SERIAL      PRIMARY KEY,
  nombre         VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE perfil_social (
  id_red_social  INTEGER      NOT NULL REFERENCES red_social(id_red_social) ON DELETE RESTRICT,
  id_usuario     INTEGER      NOT NULL REFERENCES usuario(id_usuario),
  url_perfil     VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_red_social, id_usuario)   -- un solo perfil por red y persona
);

CREATE INDEX idx_telefono_usuario ON telefono(id_usuario);
CREATE INDEX idx_perfil_usuario   ON perfil_social(id_usuario);

-- Datos iniciales
INSERT INTO red_social (nombre) VALUES ('Facebook'), ('Instagram'), ('LinkedIn'), ('X');
