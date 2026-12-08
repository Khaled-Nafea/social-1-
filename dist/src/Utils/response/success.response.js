"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const successResponse = (res, statusCode = 200, data = {}, message = "Don") => {
    return res.status(statusCode).json({ message, data });
};
exports.default = successResponse;
