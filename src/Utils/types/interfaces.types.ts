import { PrivateKey, PublicKey, Secret, SignOptions, VerifyOptions } from "jsonwebtoken";
import { TokenTypeEnum } from "../enums/user.enum";

export interface IGenerateToken {
    payload: string | object | Buffer;
    secretKey: Secret | PrivateKey;
    options?: SignOptions;
}

export interface IVerifyToken {
    token: string;
    secretKey: Secret | PublicKey ;
    options?: VerifyOptions;
}

export interface IDecodedToken {
    authrization: string;
    tokenType: TokenTypeEnum;
}

export interface ISignature {
    accessSignature: string | undefined;
    accessExpiresIn: string | undefined;
    refreshSignature: string | undefined;
    refreshExpiresIn: string | undefined;
}