-- Migracion: aislar las personas por cuenta (columna id_cuenta).
-- Ejecutar UNA vez sobre una base que ya tenia datos del esquema srv_personal.
-- Es idempotente: se puede volver a ejecutar sin romper nada.
BEGIN;

SET LOCAL search_path TO srv_personal, public;

-- 1) Añade la columna que dice de que cuenta es cada persona.
ALTER TABLE usuario ADD COLUMN IF NOT EXISTS id_cuenta UUID;

-- 2) Indice para que el filtrado por cuenta sea rapido.
CREATE INDEX IF NOT EXISTS idx_usuario_cuenta ON usuario(id_cuenta);

-- 3) Las personas que ya existian quedan SIN dueño (id_cuenta = NULL) y dejan de
--    aparecer en la app. Si quieres recuperarlas para TU cuenta, ejecuta esto
--    (reemplaza el correo por el tuyo):
--
--    UPDATE usuario
--       SET id_cuenta = (SELECT id FROM srv_auth.usuarios WHERE correo = 'tu@correo')
--     WHERE id_cuenta IS NULL;
--
-- 4) Cuando ya no queden filas con id_cuenta NULL, refuerza la integridad:
--
--    ALTER TABLE usuario ALTER COLUMN id_cuenta SET NOT NULL;

COMMIT;
