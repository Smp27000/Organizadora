# Organizadora

Backend de gestión de personal organizado en tres microservicios Node.js y una
base de datos PostgreSQL en Supabase. El repositorio separa cada servicio en
su propia rama para desplegarlo como un proyecto independiente en Vercel.

## Repositorio y ramas

Repositorio: <https://github.com/Smp27000/Organizadora>

| Rama | Contenido | Plataforma |
| --- | --- | --- |
| `main` | Documentación, scripts SQL, colección Postman y artefactos de entrega | GitHub |
| `srv-auth` | Registro, verificación, login y OAuth | Vercel |
| `srv-gestion` | Personas, teléfonos y perfiles sociales | Vercel |
| `srv-reportes` | Consulta de gestión y generación de PDF | Vercel |

Cada rama de servicio guarda el código bajo su carpeta (`srv-auth/`,
`srv-gestion/` o `srv-reportes/`). Al importar el repositorio en Vercel,
selecciona la rama correspondiente y esa misma carpeta como **Root Directory**.

## Arquitectura

```mermaid
flowchart LR
    Cliente[Cliente / Postman] -->|registro, login y OAuth| Auth[srv-auth]
    Cliente -->|Bearer JWT| Gestion[srv-gestion]
    Cliente -->|Bearer JWT| Reportes[srv-reportes]
    Reportes -->|HTTPS y reenvío del JWT| Gestion
    Auth -->|esquema srv_auth| DB[(Supabase PostgreSQL)]
    Gestion -->|esquema srv_personal| DB
```

`srv-auth` firma JWT con HS256. `srv-gestion` y `srv-reportes` verifican esos
tokens usando el mismo `JWT_SECRET`. El token se envía en
`Authorization: Bearer <token>` y nunca en la URL. `srv-reportes` reenvía el
token al endpoint protegido de gestión.

## Despliegues

| Servicio | Rama | Root Directory | Dirección pública |
| --- | --- | --- | --- |
| Autenticación | `srv-auth` | `srv-auth` | <https://organizadora-1is6.vercel.app> |
| Gestión | `srv-gestion` | `srv-gestion` | <https://organizadora-cu1y.vercel.app> |
| Reportes | `srv-reportes` | `srv-reportes` | <https://organizadora-m4cf.vercel.app> |

## Tecnologías

- Node.js 20 o superior, Express 4 y JavaScript CommonJS.
- PostgreSQL en Supabase, con los esquemas `srv_auth` y `srv_personal`.
- Zod para validar las entradas.
- `bcrypt` para contraseñas, `jsonwebtoken` para JWT y EmailJS para códigos.
- OAuth 2.0 con Google y Facebook.
- `pdfkit` para crear el archivo PDF en `srv-reportes`.
- Vercel para desplegar cada servicio por separado.

## Instalación local

Clona el repositorio y entra en la rama del servicio. En cada rama, el código
está en la carpeta del mismo nombre:

```powershell
git clone https://github.com/Smp27000/Organizadora.git
cd Organizadora
git checkout srv-auth
cd srv-auth
npm install
Copy-Item .env.example .env
npm run dev
```

Repite con `srv-gestion` o `srv-reportes`. Completa el `.env` local con los
valores de tu entorno; nunca subas ese archivo. Puertos locales por defecto:

| Servicio | Puerto |
| --- | ---: |
| `srv-auth` | 3001 |
| `srv-gestion` | 3002 |
| `srv-reportes` | 3003 |

Los tres procesos deben usar el mismo `JWT_SECRET`. Para pruebas del flujo
completo, inicia primero autenticación y gestión; reportes debe tener
`PERSONAL_SERVICE_URL=http://localhost:3002`.

## Variables de entorno

### `srv-auth`

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto local; Vercel lo administra en producción. |
| `DATABASE_URL` | URI del pooler de Supabase. |
| `DB_SSL` | `true` para Supabase. |
| `DB_SCHEMA` | `srv_auth`. |
| `JWT_SECRET` | Secreto compartido, mínimo 16 caracteres. |
| `JWT_EXPIRA_EN` | Duración del JWT, por ejemplo `1d`. |
| `EMAILJS_SERVICE_ID` | Servicio de correo de EmailJS. |
| `EMAILJS_TEMPLATE_ID` | Plantilla de verificación de EmailJS. |
| `EMAILJS_PUBLIC_KEY` | Clave pública de EmailJS. |
| `EMAILJS_PRIVATE_KEY` | Clave privada de EmailJS; mantener secreta. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google. |
| `GOOGLE_REDIRECT_URI` | Callback OAuth de Google. |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | Credenciales OAuth de Facebook. |
| `FACEBOOK_REDIRECT_URI` | Callback OAuth de Facebook. |
| `APP_REDIRECT_URL` | Página que recibe el código de intercambio OAuth. |

### `srv-gestion`

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto local; Vercel lo administra en producción. |
| `DATABASE_URL` | URI del pooler de Supabase. |
| `DB_SSL` | `true` para Supabase. |
| `DB_SCHEMA` | `srv_personal`. |
| `JWT_SECRET` | El mismo secreto usado por los otros servicios. |

### `srv-reportes`

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto local; Vercel lo administra en producción. |
| `PERSONAL_SERVICE_URL` | URL HTTPS base de `srv-gestion`, sin barra final. |
| `JWT_SECRET` | El mismo secreto usado por los otros servicios. |

Los archivos `.env.example` contienen únicamente valores de ejemplo. Define los
valores reales en **Vercel → Project Settings → Environment Variables**. Tras
cambiar variables hay que crear un nuevo despliegue o ejecutar **Redeploy**.

## Configuración de EmailJS

En EmailJS crea un servicio y una plantilla. El servicio usa estas variables de
plantilla:

| Variable de plantilla | Contenido |
| --- | --- |
| `to_email` | Correo destinatario. Configura **To Email** como `{{to_email}}`. |
| `to_name` | Nombre del destinatario. |
| `codigo` | Código de verificación de seis dígitos. |

En el asunto y el cuerpo puedes usar `{{codigo}}` y `{{to_name}}`. Configura el
Service ID, Template ID, Public Key y Private Key como variables de entorno de
`srv-auth`. En EmailJS habilita el uso desde aplicaciones no-browser y la
Private Key para llamadas desde el backend. No guardes claves en el repositorio.

## Configuración OAuth

Configura las siguientes URLs en las consolas de Google y Facebook. Sustituye
`<DOMINIO-AUTH>` por el dominio HTTPS real de Production de `srv-auth` y
registra también las URI locales si probarás en desarrollo:

| Proveedor | URI local | URI de Production |
| --- | --- | --- |
| Google | `http://localhost:3001/api/auth/google/callback` | `https://<DOMINIO-AUTH>/api/auth/google/callback` |
| Facebook | `http://localhost:3001/api/auth/facebook/callback` | `https://<DOMINIO-AUTH>/api/auth/facebook/callback` |

`APP_REDIRECT_URL` en producción debe apuntar a
`https://<DOMINIO-AUTH>/api/auth/oauth/resultado`. El callback entrega un código
temporal de un solo uso; el cliente lo canjea por el JWT mediante
`POST /api/auth/oauth/canje`.

## Endpoints

La ruta `/` de cada servicio es de estado y no requiere token. Las rutas de
gestión y reportes requieren `Authorization: Bearer <token>`.

### Autenticación (`srv-auth`)

| Método | Ruta | Uso |
| --- | --- | --- |
| POST | `/api/auth/registro` | Crear cuenta pendiente de verificación. |
| POST | `/api/auth/verificar` | Verificar correo con el código recibido. |
| POST | `/api/auth/reenviar` | Anular el código anterior y enviar otro. |
| POST | `/api/auth/login` | Iniciar sesión y obtener JWT. |
| GET | `/api/auth/google` | Iniciar OAuth con Google. |
| GET | `/api/auth/google/callback` | Callback de Google. |
| GET | `/api/auth/facebook` | Iniciar OAuth con Facebook. |
| GET | `/api/auth/facebook/callback` | Callback de Facebook. |
| GET | `/api/auth/oauth/resultado` | Mostrar el código temporal OAuth. |
| POST | `/api/auth/oauth/canje` | Canjear código de un solo uso por JWT. |

### Gestión (`srv-gestion`)

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/usuarios` | Listar personas activas. |
| GET | `/api/usuarios/completo` | Listar personas con teléfonos y perfiles. |
| POST, GET | `/api/usuarios`, `/api/usuarios/:id` | Crear y consultar personas. |
| PUT, DELETE | `/api/usuarios/:id` | Actualizar y dar de baja lógicamente. |
| GET | `/api/telefonos` | Listar teléfonos activos. |
| GET | `/api/telefonos/usuario/:usuarioId` | Listar teléfonos de una persona. |
| POST, GET | `/api/telefonos`, `/api/telefonos/:id` | Crear y consultar teléfonos. |
| PUT, DELETE | `/api/telefonos/:id` | Actualizar y dar de baja lógicamente. |
| GET, POST | `/api/redes-sociales` | Listar y crear redes. |
| GET, PUT, DELETE | `/api/redes-sociales/:id` | Consultar, actualizar y eliminar red. |
| GET | `/api/perfiles-sociales` | Listar perfiles sociales. |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | Listar perfiles de una persona. |
| POST | `/api/perfiles-sociales` | Crear perfil social. |
| GET, PUT, DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Consultar, actualizar y eliminar perfil. |

### Reportes (`srv-reportes`)

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/reportes/personas` | Generar y descargar el reporte de personas en PDF (`application/pdf`). |

Las respuestas de error usan el formato
`{"error":{"mensaje":"descripción"}}`. Los estados esperados incluyen 400
(validación), 401 (autenticación), 404 (no encontrado), 409 (conflicto), 502 y
503 (dependencia de reportes).

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
| --- | --- | --- | --- |
| Repository | `srv-autenticacion` y `srv-gestion` (`src/repositorios/*.repo.js`) | Evita mezclar consultas SQL con la lógica de negocio en los servicios. | Centraliza el SQL parametrizado y facilita mantener o cambiar consultas sin tocar controladores. |
| Singleton | `srv-autenticacion` y `srv-gestion` (`src/db/pool.js`) | Evita abrir múltiples pools de conexiones a PostgreSQL por cada petición. | Reutiliza un único `Pool` compartido en todo el proceso, reduciendo latencia y consumo de conexiones. |
| Adapter | `srv-autenticacion` (`src/servicios/oauth.servicio.js`) | Google y Facebook devuelven perfiles de usuario con estructuras distintas. | Convierte ambas respuestas a un formato común para registrar o autenticar sin duplicar lógica. |
| Facade | `srv-reportes` (`src/servicios/reportes.servicio.js`) | Generar el PDF exige consultar `srv-gestion`, transformar datos y construir el documento con `pdfkit`. | Expone una sola operación simple al controlador y oculta la coordinación entre cliente HTTP y generador PDF. |
| Chain of Responsibility | Los tres servicios (`src/middlewares/*.js` y `src/errores/manejadorErrores.js`) | Cada petición debe pasar por autenticación JWT, validación de esquema y manejo de errores. | Encadena middlewares independientes en orden fijo antes y después del controlador. |

El PDF se genera con el paquete [`pdfkit`](https://www.npmjs.com/package/pdfkit).

## Despliegue en Vercel

Importa el mismo repositorio tres veces, una por servicio. En cada proyecto
configura **Production Branch** y **Root Directory** con la tabla de ramas.
Deja que Vercel detecte Express; no se necesita `vercel.json` ni comando de
salida personalizado. Agrega solo las variables correspondientes a ese
servicio en Production y ejecuta un nuevo despliegue.

Orden recomendado:

1. Desplegar `srv-gestion` y comprobar `GET /`.
2. Desplegar `srv-auth`, configurar EmailJS/OAuth y comprobar `GET /`.
3. Configurar `PERSONAL_SERVICE_URL` con la URL de gestión y desplegar `srv-reportes`.
4. Probar login, CRUD protegido y descarga del PDF con el token obtenido.

## SQL, Postman y PDF

- Esquemas y datos ficticios: [`parametrization/`](parametrization/).
- Colección Postman: [`postman/Organizadora.postman_collection.json`](postman/Organizadora.postman_collection.json).
- PDF de ejemplo generado por el servicio desplegado: `docs/reporte_ejemplo.pdf`.

No se incluye ninguna cuenta o contraseña de prueba en Git; las credenciales de
la cuenta de evaluación se entregan por separado.
