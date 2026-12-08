"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = exports.ServerError = exports.ConflictError = exports.NotFoundError = exports.ForbiddenError = exports.UnauthorizedError = exports.BadRequestError = exports.HttpError = void 0;
class HttpError extends Error {
    statusCode;
    extra;
    constructor(message = "Error", statusCode = 400, extra) {
        super(typeof message === "string" ? message : message?.message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.extra = extra;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace?.(this, this.constructor);
    }
}
exports.HttpError = HttpError;
class BadRequestError extends HttpError {
    constructor(message = "Bad Request", extra) {
        super(message, 400, extra);
    }
}
exports.BadRequestError = BadRequestError;
class UnauthorizedError extends HttpError {
    constructor(message = "Unauthorized", extra) {
        super(message, 401, extra);
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends HttpError {
    constructor(message = "Forbidden", extra) {
        super(message, 403, extra);
    }
}
exports.ForbiddenError = ForbiddenError;
class NotFoundError extends HttpError {
    constructor(message = "Not Found", extra) {
        super(message, 404, extra);
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends HttpError {
    constructor(message = "Conflict", extra) {
        super(message, 409, extra);
    }
}
exports.ConflictError = ConflictError;
class ServerError extends HttpError {
    constructor(message = "Server Error", extra) {
        super(message, 500, extra);
    }
}
exports.ServerError = ServerError;
const globalErrorHandler = (err, req, res, next) => {
    const isHttpError = err instanceof HttpError;
    const statusCode = isHttpError ? err.statusCode : 500;
    return res.status(statusCode).json({
        message: err.message,
        extra: isHttpError ? err.extra : undefined,
        ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    });
};
exports.globalErrorHandler = globalErrorHandler;
