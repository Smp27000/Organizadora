// Utilidades para generar codigos, tokens y hashes.
const crypto = require('crypto');

// Codigo numerico de 6 digitos, por ejemplo "042317".
function generarCodigo() {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
}

// Token aleatorio de 64 caracteres (para enlaces, state y codigo de canje).
function generarToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Hash SHA-256 en hexadecimal (64 caracteres). Solo se guarda el hash, nunca el valor original.
function hashear(texto) {
  return crypto.createHash('sha256').update(texto).digest('hex');
}

// Compara dos hashes hexadecimales sin filtrar informacion por tiempos.
function hashesIguales(hashA, hashB) {
  const bufferA = Buffer.from(hashA, 'hex');
  const bufferB = Buffer.from(hashB, 'hex');
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}

module.exports = { generarCodigo, generarToken, hashear, hashesIguales };
