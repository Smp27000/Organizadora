# srv-gestion

Microservicio de **gestión de personal**. Administra personas, sus teléfonos,
las redes sociales (catálogo) y los perfiles sociales de cada persona.

Es el segundo de los tres servicios del proyecto:

| Servicio       | Responsabilidad                              | Base de datos |
| -------------- | -------------------------------------------- | ------------- |
| `srv-auth`     | Registro, verificación por correo y login    | `auth_db`     |
| **`srv-gestion`** | Personas, teléfonos, redes y perfiles     | `personal_db` |
| `srv-reportes` | Consume este servicio y genera un PDF         | (sin base)    |

---

## 1. Estructura de carpetas

```
srv-gestion/
├── api/index.js              # Entrada serverless para Vercel
├── index.js                  # Entrada para desarrollo local (npm run dev)
├── vercel.json               # Redirige todo a /api
├── package.json
├── .env.example
├── ejemplos.http             # Peticiones de prueba (VS Code REST Client)
└── src/
    ├── app.js                # Arma Express: middlewares y rutas
    ├── config/env.js         # Lee y valida las variables de entorno
    ├── db/
    │   ├── pool.js           # Conexión a PostgreSQL (Supabase)
    │   └── esquema.sql       # Tablas del servicio (ejecutar en Supabase)
    ├── errores/
    │   ├── AppError.js       # Error de negocio con código HTTP
    │   └── manejadorErrores.js # Middleware central de errores
    ├── middlewares/
    │   ├── autenticacion.js  # Verifica el token JWT (Bearer)
    │   ├── envolver.js       # Captura errores de controladores async
    │   └── validar.js        # Valida body/params con zod
    ├── esquemas/
    │   └── gestion.esquemas.js # Reglas de validación (zod)
    ├── repositorios/         # ÚNICO lugar con SQL (consultas parametrizadas)
    ├── servicios/            # Reglas de negocio
    ├── controladores/        # Reciben petición, llaman al servicio, responden
    └── rutas/                # Definen las URLs y qué middleware aplican
```

**Capas:** `rutas → controladores → servicios → repositorios`.
Cada capa solo habla con la de al lado. El SQL vive únicamente en los repositorios.

---

## 2. Patrones de diseño usados

- **Repository:** cada tabla tiene su repositorio; es el único sitio donde hay SQL.
- **Capa de servicios:** aquí están las reglas de negocio (404, 409, borrado lógico).
- **Middleware:** autenticación, validación y manejo central de errores.
- **Inyección simple:** los módulos se `require` en un solo lugar (la ruta) y se pasan hacia abajo.

**Errores:** siempre se responde con un objeto claro:

```json
{ "error": { "mensaje": "La persona no existe o fue eliminada" } }
```

---

## 3. Reglas de negocio importantes

- **Borrado lógico:** las personas y los teléfonos no se borran de verdad; se marca
  `estado = 0` y dejan de aparecer. Los registros inactivos responden **404**.
- **La edad no se guarda:** se calcula en el servidor con `age()` a partir de
  `fecha_nacimiento`.
- **Un solo perfil por red y persona:** la tabla `perfil_social` tiene clave primaria
  `(id_red_social, id_usuario)`. Si se intenta repetir → **409**.
- **No se borra una red social con perfiles:** devuelve **409**.
- **La fecha de nacimiento no puede ser futura** (se valida en zod y en la base).

### Códigos de respuesta

| Código | Cuándo |
| ------ | ------ |
| 200 | Consulta o actualización correcta |
| 201 | Recurso creado |
| 204 | Borrado correcto (sin cuerpo) |
| 400 | Datos inválidos (validación) |
| 401 | Falta el token o es inválido/vencido |
| 404 | El recurso no existe o está inactivo |
| 409 | Conflicto (perfil repetido, red con perfiles, nombre duplicado) |

---

## 4. Endpoints

Todas las rutas exigen la cabecera `Authorization: Bearer <token>` (el mismo JWT
que emite `srv-auth`, firmado con el mismo `JWT_SECRET`).

### Personas — `/api/usuarios`

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/usuarios` | Lista personas activas |
| GET | `/api/usuarios/completo` | Personas activas con teléfonos y perfiles (la usa srv-reportes) |
| GET | `/api/usuarios/:id` | Una persona |
| POST | `/api/usuarios` | Crea una persona |
| PUT | `/api/usuarios/:id` | Actualiza una persona |
| DELETE | `/api/usuarios/:id` | Baja lógica (204) |

### Teléfonos — `/api/telefonos`

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/telefonos` | Lista teléfonos activos |
| GET | `/api/telefonos/usuario/:usuarioId` | Teléfonos de una persona |
| GET | `/api/telefonos/:id` | Un teléfono |
| POST | `/api/telefonos` | Crea un teléfono |
| PUT | `/api/telefonos/:id` | Actualiza un teléfono |
| DELETE | `/api/telefonos/:id` | Baja lógica (204) |

### Redes sociales — `/api/redes-sociales`

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/redes-sociales` | Lista el catálogo de redes |
| GET | `/api/redes-sociales/:id` | Una red |
| POST | `/api/redes-sociales` | Crea una red |
| PUT | `/api/redes-sociales/:id` | Actualiza una red |
| DELETE | `/api/redes-sociales/:id` | Borra una red (409 si tiene perfiles) |

### Perfiles sociales — `/api/perfiles-sociales`

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/perfiles-sociales` | Lista todos los perfiles |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Perfiles de una persona |
| GET | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Un perfil |
| POST | `/api/perfiles-sociales` | Crea un perfil |
| PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza la URL del perfil |
| DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Borra un perfil (204) |

---

## 5. Cómo crear la base de datos (Supabase)

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto.
2. Ve a **SQL Editor**, pega el contenido de `src/db/esquema.sql` y ejecútalo.
   Esto crea las tablas `usuario`, `telefono`, `red_social`, `perfil_social`
   y carga las redes sociales iniciales.
3. En **Project Settings → Database → Connection string → URI** copia la cadena
   de conexión. Esa cadena es tu `DATABASE_URL`.
4. Supabase exige SSL, por eso en el `.env` se pone `DB_SSL=true`.

> Importante: `srv-auth` y `srv-gestion` pueden vivir en la misma base de datos
> (cada uno con sus tablas) o en proyectos distintos. Lo único que **debe**
> coincidir entre los servicios es el `JWT_SECRET`.

---

## 6. Cómo probar en local

1. Copia `.env.example` a `.env` y completa los valores:

   ```
   PORT=3002
   DATABASE_URL=postgresql://postgres:...@db.xxxx.supabase.co:5432/postgres
   DB_SSL=true
   JWT_SECRET=el_mismo_secreto_que_srv-auth
   ```

2. Instala y arranca:

   ```bash
   npm install
   npm run dev
   ```

3. Comprueba que está despierto:

   ```bash
   curl http://localhost:3002/
   # { "servicio": "srv-gestion", "estado": "ok" }
   ```

4. Para las rutas protegidas necesitas un token. Puedes obtenerlo iniciando
   sesión en `srv-auth` (`POST /api/auth/login`) y copiar el `token`.

5. Abre el archivo `ejemplos.http` en VS Code (extensión **REST Client**) y
   ejecuta las peticiones. Recuerda pegar un token real en la variable `@token`.

---

## 7. Cómo desplegar en Vercel

1. Sube el proyecto a GitHub (rama `srv-gestion`).
2. En Vercel: **New Project → importar el repositorio**.
3. Si el servicio está en una subcarpeta, en **Root Directory** selecciona
   `srv-gestion`.
4. En **Environment Variables** agrega: `DATABASE_URL`, `DB_SSL`, `JWT_SECRET`
   (los mismos valores que en local).
5. Deploy. Vercel usa `vercel.json` para enviar todo a `api/index.js`.

---

## 8. Variables de entorno

| Variable | Obligatoria | Descripción |
| -------- | ----------- | ----------- |
| `PORT` | No (por defecto 3002) | Puerto en desarrollo local |
| `DATABASE_URL` | Sí | Cadena de conexión a PostgreSQL (Supabase) |
| `DB_SSL` | No (`false`) | Pon `true` con Supabase |
| `JWT_SECRET` | Sí (mín. 16) | **El mismo** que usa `srv-auth` |
