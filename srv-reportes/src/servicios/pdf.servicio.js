// Genera el PDF del reporte con pdfkit.
// No devuelve nada: escribe directamente sobre el flujo de salida (res).
const PDFDocument = require('pdfkit');

function formatearTelefonos(telefonos) {
  if (!telefonos || telefonos.length === 0) return 'ninguno';
  return telefonos.map((t) => `${t.numero} (${t.tipo})`).join(', ');
}

function formatearPerfiles(perfiles) {
  if (!perfiles || perfiles.length === 0) return 'ninguno';
  return perfiles.map((p) => `${p.red}: ${p.url}`).join('  |  ');
}

function generar(personas, salida) {
  const doc = new PDFDocument({ margin: 45, size: 'A4' });
  doc.pipe(salida);

  // Encabezado
  doc.fontSize(20).fillColor('#1a237e').text('Reporte de personas', { align: 'center' });
  doc.moveDown(0.3);
  doc
    .fontSize(10)
    .fillColor('#555555')
    .text(`Total: ${personas.length} persona(s)  -  ${new Date().toISOString().slice(0, 10)}`, {
      align: 'center',
    });
  doc.moveDown(1);
  doc.moveTo(45, doc.y).lineTo(550, doc.y).strokeColor('#cccccc').stroke();
  doc.moveDown(1);

  if (personas.length === 0) {
    doc.fontSize(12).fillColor('#333333').text('No hay personas registradas.');
    doc.end();
    return;
  }

  // Una ficha por persona
  personas.forEach((persona, indice) => {
    doc
      .fontSize(13)
      .fillColor('#0d47a1')
      .text(`${indice + 1}. ${persona.nombre} ${persona.apellido}`);
    doc.fontSize(10).fillColor('#333333');
    doc.text(`   Edad: ${persona.edad} anios  |  Ciudad: ${persona.ciudad}`);
    doc.text(`   Nacimiento: ${persona.fecha_nacimiento}`);
    doc.text(`   Telefonos: ${formatearTelefonos(persona.telefonos)}`);
    doc.text(`   Perfiles: ${formatearPerfiles(persona.perfiles)}`);
    doc.moveDown(0.8);
  });

  doc.end();
}

module.exports = { generar };
