import { NextFunction, Request, Response } from "express";
import { HttpError } from "../Utils/response/error.response";

export const globalErrorHandler = (err: HttpError, req: Request, res: Response, next: NextFunction) => {
    
    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
        errorDetails: err
    });
};