// Envio del codigo de verificacion con EmailJS, SIEMPRE desde el backend.
// El cliente nunca envia este correo: si lo hiciera, el codigo quedaria expuesto.
const emailjs = require('@emailjs/nodejs');
const { requerida } = require('../config/env');

// Devuelve { enviado: true|false }. Si falla el correo NO se detiene el registro:
// se informa y la persona puede pedir el reenvio.
async function enviarCodigoVerificacion({ correo, nombre, codigo }) {
  const parametros = {
    to_email: correo,
    to_name: nombre,
    codigo,
  };

  try {
    await emailjs.send(
      requerida('EMAILJS_SERVICE_ID'),
      requerida('EMAILJS_TEMPLATE_ID'),
      parametros,
      {
        publicKey: requerida('EMAILJS_PUBLIC_KEY'),
        privateKey: requerida('EMAILJS_PRIVATE_KEY'),
      }
    );
    return { enviado: true };
  } catch (error) {
    console.error(
      'No se pudo enviar el correo de verificacion:',
      (error && (error.text || error.message)) || error
    );
    return { enviado: false };
  }
}

module.exports = { enviarCodigoVerificacion };
