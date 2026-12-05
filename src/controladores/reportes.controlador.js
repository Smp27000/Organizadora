// Controlador de reportes.
const servicio = require('../servicios/reportes.servicio');
const pdf = require('../servicios/pdf.servicio');
const envolver = require('../middlewares/envolver');

// GET /api/reportes/personas -> descarga un PDF con el listado de personas.
const personasPdf = envolver(async (req, res) => {
  // Se piden los datos a srv-gestion reenviando el token del usuario.
  const personas = await servicio.obtenerPersonas(req.token);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-personas.pdf"');

  // pdfkit escribe el PDF directamente en la respuesta.
  pdf.generar(personas, res);
});

module.exports = { personasPdf };
