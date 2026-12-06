// Exporta la app para Vercel y la inicia cuando se ejecuta localmente.
const app = require('./src/app');
const { env } = require('./src/config/env');

if (require.main === module) {
  app.listen(env.PUERTO, () => {
    console.log(`srv-auth escuchando en http://localhost:${env.PUERTO}`);
  });
}

module.exports = app;
