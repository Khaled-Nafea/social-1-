"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_enum_js_1 = require("../enums/user.enum.js");
const error_response_js_1 = require("../response/error.response.js");
const config_service_js_1 = require("../../../config/config.service.js");
const DB_repository_js_1 = require("../../DB/DB.repository.js");
const mongoose_1 = require("mongoose");
const redis_service_js_1 = require("../../DB/redis.service.js");
class TokenService {
    userRepo = new DB_repository_js_1.UserRepository();
    redisService = new redis_service_js_1.RedisService();
    generateToken = ({ payload, secretKey, options }) => {
        const token = jsonwebtoken_1.default.sign(payload, secretKey, options);
        return token;
    };
    verifyToken = ({ token, secretKey, options }) => {
        return jsonwebtoken_1.default.verify(token, secretKey, options);
    };
    decodedToken = async ({ authrization, tokenType = user_enum_js_1.TokenTypeEnum.ACCESS }) => {
        const [bearer, token] = authrization?.split(' ') || [];
        if (bearer !== 'Bearer' || !token)
            throw new error_response_js_1.BadRequestError('Invalid token');
        const unverified = jsonwebtoken_1.default.decode(token);
        if (!unverified)
            throw new error_response_js_1.BadRequestError('Invalid token');
        const signature = this.getSignature({
            signatureLevel: unverified.role === user_enum_js_1.roleEnum.ADMIN ? user_enum_js_1.signatureEnum.ADMIN : user_enum_js_1.signatureEnum.USER,
        });
        const decoded = this.verifyToken({
            token,
            secretKey: tokenType === user_enum_js_1.TokenTypeEnum.ACCESS ? signature.accessSignature : signature.refreshSignature,
        });
        const userId = decoded?.sub;
        if (!userId || !mongoose_1.Types.ObjectId.isValid(userId))
            throw new error_response_js_1.BadRequestError('Invalid token');
        const isRevoked = await this.redisService.getRedis(this.redisService.revokeTokenKey({ userId, jti: decoded.jti }));
        if (isRevoked)
            throw new Error("Token is revoked, please login again");
        const user = await this.userRepo.findByIdDocument({ id: new mongoose_1.Types.ObjectId(userId) });
        if (!user)
            throw new error_response_js_1.BadRequestError('Not Registered User');
        return { user, decoded };
    };
    getSignature = ({ signatureLevel = user_enum_js_1.signatureEnum.USER }) => {
        if (signatureLevel === user_enum_js_1.signatureEnum.ADMIN) {
            return {
                accessSignature: config_service_js_1.JWT_ADMIN_SECRET_ACCESS,
                refreshSignature: config_service_js_1.JWT_ADMIN_SECRET_REFRESH,
                accessExpiresIn: config_service_js_1.JWT_EXPIRES_IN_ACCESS,
                refreshExpiresIn: config_service_js_1.JWT_EXPIRES_IN_REFRESH,
            };
        }
        return {
            accessSignature: config_service_js_1.JWT_USER_SECRET_ACCESS,
            refreshSignature: config_service_js_1.JWT_USER_SECRET_REFRESH,
            accessExpiresIn: config_service_js_1.JWT_EXPIRES_IN_ACCESS,
            refreshExpiresIn: config_service_js_1.JWT_EXPIRES_IN_REFRESH,
        };
    };
}
exports.TokenService = TokenService;
// export const getNewLoginCredentials = async (user) => {
//    const signature = await getSignature({signatureLevel: user.role != signatureEnum.USER ? signatureEnum.ADMIN : signatureEnum.USER });
//    const jwtid = uuid();
//    const accessToken = generateToken({ payload: { id: user._id }, secretKey: signature.accessSignature, 
//     options: { expiresIn: JWT_EXPIRES_IN_ACCESS, jwtid } });
//    const refreshToken = generateToken({ payload: { id: user._id }, secretKey: signature.refreshSignature, 
//     options: { expiresIn: JWT_EXPIRES_IN_REFRESH, jwtid } });
//    return { accessToken, refreshToken };
// };
