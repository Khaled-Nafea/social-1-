export class HttpError extends Error {
    statusCode: number;
    extra?: unknown;

    constructor(message: string | Error = "Error", statusCode = 400, extra?: unknown) {
        super(typeof message === "string" ? message : message?.message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.extra = extra;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace?.(this, this.constructor);
    }
}

export class BadRequestError extends HttpError {
    constructor(message = "Bad Request", extra?: unknown) {
        super(message, 400, extra);
    }
}

export class UnauthorizedError extends HttpError {
    constructor(message = "Unauthorized", extra?: unknown) {
        super(message, 401, extra);
    }
}

export class ForbiddenError extends HttpError {
    constructor(message = "Forbidden", extra?: unknown) {
        super(message, 403, extra);
    }
}

export class NotFoundError extends HttpError {
    constructor(message = "Not Found", extra?: unknown) {
        super(message, 404, extra);
    }
}

export class ConflictError extends HttpError {
    constructor(message = "Conflict", extra?: unknown) {
        super(message, 409, extra);
    }
}

export class ServerError extends HttpError {
    constructor(message = "Server Error", extra?: unknown) {
        super(message, 500, extra);
    }
}

export const globalErrorHandler = (err: any, req: any, res: any, next: any) => {
    const isHttpError = err instanceof HttpError;
    const statusCode = isHttpError ? err.statusCode : 500;

    return res.status(statusCode).json({
        message: err.message,
        extra: isHttpError ? err.extra : undefined,
        ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    });
};