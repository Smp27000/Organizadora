// Punto de entrada SOLO para desarrollo local (npm run dev / npm start).
// En Vercel se usa api/index.js como funcion serverless.
const app = require('./src/app');
const { env } = require('./src/config/env');

app.listen(env.PUERTO, () => {
  console.log(`srv-reportes escuchando en http://localhost:${env.PUERTO}`);
});
