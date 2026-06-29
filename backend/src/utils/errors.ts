export class UnauthorizedError extends Error {
  statusCode = 401;

  constructor(message = 'Sessão expirada. Faça login novamente.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}
