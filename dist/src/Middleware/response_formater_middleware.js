"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseFormater = void 0;
const responseFormater = (handler) => {
    return async (req, res, next) => {
        try {
            const result = await handler(req, res, next);
            if (res.headersSent) {
                return;
            }
            return res.status(200).json({
                success: true,
                message: result?.message ?? "Operation successful",
                data: result?.data || result || {}
            });
        }
        catch (error) {
            next(error);
        }
    };
};
exports.responseFormater = responseFormater;
