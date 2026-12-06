# srv-auth — Microservicio de autenticación

Registro e inicio de sesión de las **cuentas** de la aplicación. Es independiente del Microservicio de gestión de personal: las cuentas que inician sesión no son las personas registradas.

Qué hace:

- Registro con correo, contraseña y nombre (la cuenta queda **pendiente de verificación**).
- Verificación por **código de 6 dígitos** enviado por correo con EmailJS desde el backend.
- Login con correo y contraseña (solo si la cuenta está verificada).
- Login con **Google** y **Facebook** (OAuth 2.0, Authorization Code).
- Entrega del JWT por un **código de intercambio** de un solo uso (el JWT nunca viaja en la URL).

---

## 1. Estructura y dónde está cada patrón

```
srv-auth/
├── index.js                  # exporta Express y permite el arranque local
├── api/index.js              # entrada serverless compatible
├── vercel.json               # sin rewrites que alteren las rutas de Express
├── package.json
├── .env.example              # plantilla de variables (sin secretos)
├── ejemplos.http             # peticiones de prueba (REST Client)
└── src/
    ├── app.js                # arma Express, middlewares globales y rutas
    ├── config/env.js         # lectura y validación de variables de entorno
    ├── db/
    │   ├── pool.js           # pool de PostgreSQL (Supabase)
    │   └── esquema.sql       # DDL de auth_db
    ├── esquemas/             # validación de entrada con zod
    ├── rutas/                # rutas -> controladores
    ├── controladores/        # reciben la petición y responden
    ├── servicios/            # reglas de negocio
    ├── repositorios/         # ÚNICO lugar con SQL (consultas parametrizadas)
    ├── middlewares/          # validar (zod) y envolver (errores async)
    ├── errores/              # AppError + middleware central de errores
    ├── utilidades/           # códigos, tokens y hashes
    └── vistas/               # página HTML de resultado del OAuth
```

Dónde está cada patrón (para explicarlo en clase):

| Patrón | Archivo |
|---|---|
| Repository | `src/repositorios/*.repo.js` |
| Capa de servicios | `src/servicios/*.servicio.js` |
| Middleware | `src/middlewares/validar.js`, `src/middlewares/envolver.js`, `src/errores/manejadorErrores.js` |
| Inyección de dependencias simple | cada capa hace `require` de la capa de abajo (router → controlador → servicio → repositorio) |
| Encapsulamiento | el SQL solo existe en `src/repositorios/`, con parámetros `$1, $2…` |
| Manejo de errores | `src/errores/AppError.js` + `manejadorErrores.js` |

---

## 2. Requisitos

- Node.js 20 o superior.
- Una base PostgreSQL. Se usa **Supabase** (plan gratuito).
- Cuenta de **EmailJS** (plan gratuito).
- App de **Google** y app de **Facebook** (para el OAuth).
- Cuenta de **Vercel** (para el despliegue).

---

## 3. Variables de entorno

Copia `.env.example` como `.env` y complétalo. Nunca subas el `.env` al repositorio.

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto local. En Vercel lo pone la plataforma. |
| `DATABASE_URL` | Cadena de conexión de Supabase. |
| `DB_SSL` | `true` en Supabase (exige SSL). |
| `JWT_SECRET` | Secreto con el que se firma el JWT (mínimo 16 caracteres). **Los tres servicios usan el mismo.** |
| `JWT_EXPIRA_EN` | Vencimiento del token, por ejemplo `1d`. |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Envío del código de verificación. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Login con Google. |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`, `FACEBOOK_REDIRECT_URI` | Login con Facebook. |
| `APP_REDIRECT_URL` | A dónde se redirige tras un OAuth correcto, con el código de un solo uso. |

---

## 4. Base de datos en Supabase

1. Entra a <https://supabase.com> y crea un proyecto (guarda la contraseña de la base).
2. En el panel del proyecto, abre **SQL Editor**, pega todo el contenido de `src/db/esquema.sql` y pulsa **Run**.
3. Abre **Connect** (botón arriba) y copia la cadena de **Connection pooling** (URI). Reemplaza `[YOUR-PASSWORD]` por la contraseña que guardaste.
4. Ese texto es tu `DATABASE_URL`. Deja `DB_SSL=true`.

---

## 5. Credenciales de EmailJS (envío del código)

El backend envía el correo; la app nunca lo envía, porque el código quedaría expuesto.

1. Crea una cuenta en <https://www.emailjs.com>.
2. **Email Services → Add New Service**: conecta tu correo (Gmail, Outlook, etc.) y **autoriza** el envío. Copia el **Service ID** → `EMAILJS_SERVICE_ID`.
3. **Email Templates → Create New Template**:
   - En el campo **To Email** escribe `{{to_email}}`.
   - En **Subject** por ejemplo: `Tu codigo de verificacion: {{codigo}}`.
   - En el cuerpo usa `Hola {{to_name}}, tu codigo es {{codigo}}`.
   - Guarda y copia el **Template ID** → `EMAILJS_TEMPLATE_ID`.
4. **Account → General**: copia la **Public Key** → `EMAILJS_PUBLIC_KEY`.
5. **Account → Security** (esto es lo que exige el numeral 3.1):
   - Marca **“Allow EmailJS API for non-browser applications”**. Sin esta casilla, el envío desde el backend falla con error 400.
   - Activa **“Use Private Key”** y copia la **Private Key** → `EMAILJS_PRIVATE_KEY`.
6. Envía una prueba desde **Email Templates → Test it** para confirmar que el correo llega a una bandeja real (revisa también Spam).

> Nota: el plan gratuito permite ~200 correos al mes. Con eso alcanza para la sustentación.

---

## 6. Credenciales de Google (OAuth)

1. Entra a <https://console.cloud.google.com> y crea un proyecto.
2. **APIs y servicios → Pantalla de consentimiento de OAuth → Externo**. Completa nombre, correo de soporte y correo de contacto. En **Usuarios de prueba** agrega tu propio correo.
3. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
4. En **URIs de redireccionamiento autorizados** agrega las dos:
   - `http://localhost:3001/api/auth/google/callback`
   - `https://NOMBRE-DE-TU-SERVICIO.vercel.app/api/auth/google/callback`
5. Copia el **ID de cliente** → `GOOGLE_CLIENT_ID` y el **Secreto** → `GOOGLE_CLIENT_SECRET`.

Solo se piden los permisos `openid email profile`.

---

## 7. Credenciales de Facebook (OAuth)

1. Entra a <https://developers.facebook.com> y crea una app (tipo “Consumer”).
2. Agrega el producto **Facebook Login**.
3. **Facebook Login → Settings → Valid OAuth Redirect URIs** agrega:
   - `http://localhost:3001/api/auth/facebook/callback`
   - `https://NOMBRE-DE-TU-SERVICIO.vercel.app/api/auth/facebook/callback`
4. **Configuración → Básica**: copia el **App ID** → `FACEBOOK_CLIENT_ID` y el **App Secret** → `FACEBOOK_CLIENT_SECRET`.
5. Mientras la app está en modo **Desarrollo** funciona para administradores y usuarios de prueba. Para el permiso `email` en producción Facebook pide revisión.

Solo se piden los permisos `email public_profile`.

---

## 8. Probar en local

```bash
cd srv-auth
npm install
npm run dev
```

El servicio queda en `http://localhost:3001`. Prueba la ruta de estado en el navegador: `http://localhost:3001/`.

Abre `ejemplos.http` con la extensión **REST Client** de VS Code y ejecuta las peticiones en orden. Cubre los casos 200/201, 400, 401, 403, 404 y 409.

Para el flujo OAuth, abre en el **navegador** (no en `ejemplos.http`):

```
http://localhost:3001/api/auth/google
http://localhost:3001/api/auth/facebook
```

Tras iniciar sesión, el callback te redirige a `APP_REDIRECT_URL` con el código de un solo uso. La página `/api/auth/oauth/resultado` lo muestra y trae un botón para cambiarlo por el JWT.

---

## 9. Desplegar en Vercel

Cada servicio se despliega como un proyecto aparte, apuntando a su rama.

1. Sube la rama `srv-auth` a GitHub.
2. En <https://vercel.com> pulsa **Add New → Project** e importa el repositorio.
3. En **Production Branch** elige `srv-auth`.
4. En **Root Directory** elige la carpeta `srv-auth`.
5. Deja que Vercel detecte **Express** automáticamente; no hacen falta comandos de Build ni Output.
6. En **Environment Variables** agrega TODAS las variables del `.env`, cambiando:
   - `GOOGLE_REDIRECT_URI` y `FACEBOOK_REDIRECT_URI` por las URLs de Vercel.
   - `APP_REDIRECT_URL` por `https://NOMBRE-DE-TU-SERVICIO.vercel.app/api/auth/oauth/resultado`
     (para la revisión en clase se cambia por el enlace profundo de la app, con un enlace absoluto `http://` o `https://`).
7. Pulsa **Deploy**. Al terminar, usa la URL del proyecto y repite los pasos 4 y 3 de las secciones de Google y Facebook con esa URL.
8. Comprueba `https://NOMBRE-DE-TU-SERVICIO.vercel.app/`: debe responder `{"servicio":"srv-auth","estado":"ok"}`.

Nota: Express se exporta desde `index.js` para que Vercel gestione las rutas directamente, sin reescrituras globales.

---

## 10. Rutas

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registro con correo, contraseña y nombre. |
| POST | `/api/auth/verificar` | Verificación con el código de 6 dígitos. |
| POST | `/api/auth/reenviar` | Reenvía el código (anula el anterior). |
| POST | `/api/auth/login` | Login con correo y contraseña. |
| GET | `/api/auth/google` | Inicia el flujo con Google. |
| GET | `/api/auth/google/callback` | Callback de Google. |
| GET | `/api/auth/facebook` | Inicia el flujo con Facebook. |
| GET | `/api/auth/facebook/callback` | Callback de Facebook. |
| GET | `/api/auth/oauth/resultado` | Muestra el código recibido (para probar). |
| POST | `/api/auth/oauth/canje` | Cambia el código de un solo uso por el JWT. |

---

## 11. Reglas aplicadas

- El código de verificación es aleatorio (`crypto.randomInt`), de un solo uso, se guarda **hasheado** (SHA-256) y vence en **15 minutos**. Admite máximo **5 intentos**.
- El reenvío **anula** la verificación anterior.
- Solo una cuenta **verificada** puede iniciar sesión.
- La contraseña se guarda con **bcrypt**, nunca en texto plano.
- Si falla el envío del correo, el registro **no se detiene**: responde `correoEnviado: false` y se puede pedir el reenvío.
- El `state` del OAuth es aleatorio, de un solo uso y con vencimiento (10 minutos).
- Una sola cuenta por correo: si la cuenta existía sin verificar, se anula su contraseña y se marca verificada.
- El código de intercambio vence en **5 minutos** y es de un solo uso.
- Toda entrada se valida (400) y los errores internos nunca se exponen.
