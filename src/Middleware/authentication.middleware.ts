import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { TokenService } from "../Utils/token/token.js";
import { TokenTypeEnum } from "../Utils/enums/user.enum.js";
import { UnauthorizedError } from "../Utils/response/error.response.js";
import { IUser } from "../Utils/types/user.types.js";

declare global {
    namespace Express {
        interface Request {
            user?: IUser;
            decoded?: JwtPayload;
        }
    }
}

const tokenService = new TokenService();

export const authentication = async (req: Request, _res: Response, next: NextFunction) => {
    try {
        const { user, decoded } = await tokenService.decodedToken({
            authrization: req.headers.authorization as string,
            tokenType: TokenTypeEnum.ACCESS,
        });

        req.user = user;
        req.decoded = decoded;
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new UnauthorizedError(error.message));
        }
        next(error);
    }
};