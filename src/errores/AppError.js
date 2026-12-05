// Error de negocio controlado. `estado` es el codigo HTTP que se devolvera.
class AppError extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.name = 'AppError';
    this.estado = estado;
  }
}

module.exports = AppError;
