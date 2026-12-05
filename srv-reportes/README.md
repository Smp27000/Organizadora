# srv-reportes

Microservicio de **reportes**. **No tiene base de datos**: pide los datos a
`srv-gestion` por HTTPS y arma un **PDF** con la librería `pdfkit`.

Es el tercero de los tres servicios del proyecto:

| Servicio       | Responsabilidad                              | Base de datos |
| -------------- | -------------------------------------------- | ------------- |
| `srv-auth`     | Registro, verificación por correo y login    | `auth_db`     |
| `srv-gestion`  | Personas, teléfonos, redes y perfiles        | `personal_db` |
| **`srv-reportes`** | Consume srv-gestion y genera un PDF      | (sin base)    |

---

## 1. Estructura de carpetas

```
srv-reportes/
├── api/index.js              # Entrada serverless para Vercel
├── index.js                  # Entrada para desarrollo local (npm run dev)
├── vercel.json               # Redirige todo a /api
├── package.json
├── .env.example
├── ejemplos.http             # Peticiones de prueba (VS Code REST Client)
└── src/
    ├── app.js                # Arma Express: middlewares y rutas
    ├── config/env.js         # Lee y valida las variables de entorno
    ├── errores/
    │   ├── AppError.js       # Error de negocio con código HTTP
    │   └── manejadorErrores.js # Middleware central de errores
    ├── middlewares/
    │   ├── autenticacion.js  # Verifica el token JWT (Bearer)
    │   └── envolver.js       # Captura errores de controladores async
    ├── servicios/
    │   ├── gestion.cliente.js   # Único lugar con `fetch` hacia srv-gestion
    │   ├── reportes.servicio.js # Obtiene los datos para el reporte
    │   └── pdf.servicio.js      # Genera el PDF con pdfkit
    ├── controladores/        # Reciben petición, llaman al servicio, responden
    └── rutas/                # Definen las URLs y qué middleware aplican
```

---

## 2. Cómo funciona (flujo)

1. El cliente pide `GET /api/reportes/personas` con su token (`Bearer`).
2. `srv-reportes` **verifica el token** (mismo `JWT_SECRET`). Si falta o es inválido → **401**.
3. `srv-reportes` llama a `srv-gestion` (`GET /api/usuarios/completo`) **reenviando el token**.
4. Con los datos recibidos, `pdfkit` arma el PDF y se descarga.

```
Cliente ──► srv-reportes ──(HTTPS)──► srv-gestion ──► PostgreSQL
              (pdfkit)                    (JSON)
```

---

## 3. Patrones de diseño usados

- **Capa de servicios:** `gestion.cliente` (hablar con el otro servicio),
  `reportes.servicio` (orquestar) y `pdf.servicio` (armar el documento).
- **Middleware:** autenticación y manejo central de errores.
- **Inyección simple:** los módulos se `require` en un solo lugar (la ruta).

**Errores:** siempre se responde con un objeto claro:

```json
{ "error": { "mensaje": "El servicio de gestion no esta disponible" } }
```

---

## 4. Endpoint

Todas las rutas exigen `Authorization: Bearer <token>` (el mismo JWT de `srv-auth`).

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/reportes/personas` | Descarga un PDF con el listado de personas (200, `application/pdf`) |

### Códigos de respuesta

| Código | Cuándo |
| ------ | ------ |
| 200 | PDF generado correctamente |
| 401 | Falta el token, es inválido, o srv-gestion lo rechazó |
| 502 | srv-gestion respondió con un error |
| 503 | No se pudo contactar a srv-gestion (caído o sin responder) |
| 500 | Error interno inesperado |

---

## 5. Cómo probar en local

Primero debe estar corriendo `srv-gestion` en `http://localhost:3002`.

1. Copia `.env.example` a `.env` y completa los valores:

   ```
   PORT=3003
   PERSONAL_SERVICE_URL=http://localhost:3002
   JWT_SECRET=el_mismo_secreto_que_srv-auth_y_srv-gestion
   ```

2. Instala y arranca:

   ```bash
   npm install
   npm run dev
   ```

3. Comprueba que está despierto:

   ```bash
   curl http://localhost:3003/
   # { "servicio": "srv-reportes", "estado": "ok" }
   ```

4. Consigue un token en `srv-auth` (`POST /api/auth/login`) y usa `ejemplos.http`
   (extensión **REST Client** de VS Code). Al ejecutar la petición del PDF,
   el archivo `reporte-personas.pdf` se descarga.

---

## 6. Cómo desplegar en Vercel

1. Sube el proyecto a GitHub (rama `srv-reportes`).
2. En Vercel: **New Project → importar el repositorio**.
3. Si el servicio está en una subcarpeta, en **Root Directory** selecciona
   `srv-reportes`.
4. En **Environment Variables** agrega:
   - `PERSONAL_SERVICE_URL` = URL pública de `srv-gestion` (la que dio Vercel).
   - `JWT_SECRET` = el mismo de los otros dos servicios.
5. Deploy. Vercel usa `vercel.json` para enviar todo a `api/index.js`.

> Importante: este servicio necesita que `srv-gestion` esté desplegado y
> accesible por HTTPS en la URL que pongas en `PERSONAL_SERVICE_URL`.

---

## 7. Variables de entorno

| Variable | Obligatoria | Descripción |
| -------- | ----------- | ----------- |
| `PORT` | No (por defecto 3003) | Puerto en desarrollo local |
| `PERSONAL_SERVICE_URL` | Sí | URL base de `srv-gestion`, sin barra final |
| `JWT_SECRET` | Sí (mín. 16) | **El mismo** que usan `srv-auth` y `srv-gestion` |
