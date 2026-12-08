import { NextFunction, Request, Response } from "express";

export const responseFormater = (handler: Function) => {
    return async (req: Request, res: Response, next: NextFunction) => {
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
        } catch (error) {
            next(error);
        }
    };
};
