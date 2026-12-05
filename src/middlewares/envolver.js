// Envuelve controladores async para que cualquier error llegue al middleware central.
function envolver(controlador) {
  return (req, res, next) => {
    Promise.resolve(controlador(req, res, next)).catch(next);
  };
}

module.exports = envolver;
