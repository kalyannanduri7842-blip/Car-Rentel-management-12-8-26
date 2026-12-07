export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string, public readonly details?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
export class BadRequestError extends AppError { constructor(msg: string, details?: unknown) { super(400, msg, details); } }
export class UnauthorizedError extends AppError { constructor(msg = 'Authentication required') { super(401, msg); } }
export class ForbiddenError extends AppError { constructor(msg = 'Forbidden: insufficient privileges') { super(403, msg); } }
export class NotFoundError extends AppError { constructor(msg = 'Resource not found') { super(404, msg); } }
export class ConflictError extends AppError { constructor(msg: string) { super(409, msg); } }
