import jwt from 'jsonwebtoken';
import { roleEnum, signatureEnum, TokenTypeEnum } from '../enums/user.enum.js';
import { BadRequestError } from '../response/error.response.js';
import { IDecodedToken, IGenerateToken, ISignature, IVerifyToken } from '../types/interfaces.types.js';
import { JWT_EXPIRES_IN_ACCESS, JWT_EXPIRES_IN_REFRESH, JWT_ADMIN_SECRET_ACCESS, JWT_ADMIN_SECRET_REFRESH, JWT_USER_SECRET_ACCESS, JWT_USER_SECRET_REFRESH } from '../../../config/config.service.js';
import { UserRepository } from '../../DB/DB.repository.js';
import { Types } from 'mongoose';
import { RedisService } from '../../DB/redis.service.js';



export class TokenService {

    private userRepo= new UserRepository();
    private redisService = new RedisService();

    generateToken = ({ payload, secretKey, options}: IGenerateToken): string => {
        const token = jwt.sign(payload, secretKey, options);
        return token;
    };

    verifyToken = ({ token, secretKey, options }: IVerifyToken): string | jwt.JwtPayload | jwt.Jwt | undefined => {
        return jwt.verify(token, secretKey, options);
    };

    decodedToken = async ({ authrization, tokenType = TokenTypeEnum.ACCESS }: IDecodedToken) => {
        const [bearer, token] = authrization?.split(' ') || [];

        if (bearer !== 'Bearer' || !token) throw new BadRequestError('Invalid token');

        const unverified = jwt.decode(token) as jwt.JwtPayload | null;
        if (!unverified) throw new BadRequestError('Invalid token');

        const signature = this.getSignature({
            signatureLevel: unverified.role === roleEnum.ADMIN ? signatureEnum.ADMIN : signatureEnum.USER,
        });

        const decoded = this.verifyToken({
            token,
            secretKey: tokenType === TokenTypeEnum.ACCESS ? signature.accessSignature! : signature.refreshSignature!,
        } as IVerifyToken) as jwt.JwtPayload;

        const userId = decoded?.sub;
        if (!userId || !Types.ObjectId.isValid(userId)) throw new BadRequestError('Invalid token');

        const isRevoked = await this.redisService.getRedis(
            this.redisService.revokeTokenKey({ userId, jti: decoded.jti! })
        );
        if (isRevoked) throw new Error("Token is revoked, please login again");

        const user = await this.userRepo.findByIdDocument({ id: new Types.ObjectId(userId) });
        if (!user) throw new BadRequestError('Not Registered User');

        return { user, decoded };
    };

    getSignature = ({ signatureLevel = signatureEnum.USER }: { signatureLevel: signatureEnum }): ISignature => {
    if (signatureLevel === signatureEnum.ADMIN) {
        return {
            accessSignature: JWT_ADMIN_SECRET_ACCESS,
            refreshSignature: JWT_ADMIN_SECRET_REFRESH,
            accessExpiresIn: JWT_EXPIRES_IN_ACCESS,
            refreshExpiresIn: JWT_EXPIRES_IN_REFRESH,
        };
    }

    return {
        accessSignature: JWT_USER_SECRET_ACCESS,
        refreshSignature: JWT_USER_SECRET_REFRESH,
        accessExpiresIn: JWT_EXPIRES_IN_ACCESS,
        refreshExpiresIn: JWT_EXPIRES_IN_REFRESH,
    };
    };

}


// export const getNewLoginCredentials = async (user) => {
//    const signature = await getSignature({signatureLevel: user.role != signatureEnum.USER ? signatureEnum.ADMIN : signatureEnum.USER });

//    const jwtid = uuid();

//    const accessToken = generateToken({ payload: { id: user._id }, secretKey: signature.accessSignature, 
//     options: { expiresIn: JWT_EXPIRES_IN_ACCESS, jwtid } });
    
//    const refreshToken = generateToken({ payload: { id: user._id }, secretKey: signature.refreshSignature, 
//     options: { expiresIn: JWT_EXPIRES_IN_REFRESH, jwtid } });

//    return { accessToken, refreshToken };
// };

