// Punto de entrada SOLO para desarrollo local (npm run dev / npm start).
// En Vercel no se usa este archivo: la plataforma detecta Express solo
// (a traves de src/app.js) y ejecuta la app como una funcion.
const app = require('./src/app');
const { env } = require('./src/config/env');

app.listen(env.PUERTO, () => {
  console.log(`srv-reportes escuchando en http://localhost:${env.PUERTO}`);
});
