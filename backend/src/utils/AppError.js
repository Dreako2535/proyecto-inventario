// Error de negocio con código HTTP asociado.
class AppError extends Error {
  constructor(message, status = 400, detalles = []) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

module.exports = AppError;
