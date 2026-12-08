"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const hash_security_1 = require("./../../Utils/security/hash.security");
const error_response_1 = require("../../Utils/response/error.response");
const DB_repository_1 = require("./../../DB/DB.repository");
const encryption_security_1 = __importDefault(require("../../Utils/security/encryption.security"));
const crypto_1 = __importDefault(require("crypto"));
const nodemailer_1 = __importDefault(require("../../Utils/email/nodemailer"));
const redis_service_1 = require("../../DB/redis.service");
const token_1 = require("../../Utils/token/token");
const config_service_1 = require("../../../config/config.service");
const user_enum_1 = require("../../Utils/enums/user.enum");
const google_auth_library_1 = require("google-auth-library");
class AuthService {
    userRepository = new DB_repository_1.UserRepository();
    encryptionService = new encryption_security_1.default(process.env.SECRET_KEY);
    redisService = new redis_service_1.RedisService();
    tokenService = new token_1.TokenService();
    async signup(body) {
        const { firstName, lastName, email, password, phone, age, gender } = body;
        const isEmailExist = await this.userRepository.findOneDocument({ email });
        if (isEmailExist) {
            throw new error_response_1.ConflictError("Email already exists");
        }
        let phoneEncryption;
        if (phone) {
            phoneEncryption = this.encryptionService.encrypt(phone);
        }
        const hashedPassword = await (0, hash_security_1.generateHash)(password);
        const user = { firstName, lastName, email, password: hashedPassword, phone: phoneEncryption, age, gender };
        const createdUser = await this.userRepository.createDocument(user);
        await this.SendEmail(email);
        return createdUser;
    }
    async SendEmail(email) {
        const otp = crypto_1.default.randomInt(100000, 999999).toString();
        const hashedOtp = await (0, hash_security_1.generateHash)(otp);
        await nodemailer_1.default.sendEmail({
            to: email,
            subject: "OTP",
            text: `Your OTP is ${otp}`,
        });
        await this.redisService.setRedis({
            key: `otp:${email}`,
            value: hashedOtp,
            ttl: 60 * 5,
        });
    }
    async signin(body) {
        const { email, password } = body;
        const user = await this.userRepository.findOneDocument({ email });
        if (!user) {
            throw new error_response_1.NotFoundError("Email not found");
        }
        const isPasswordMatch = await (0, hash_security_1.compareHash)(password, user.password);
        if (!isPasswordMatch) {
            throw new error_response_1.ConflictError("Password not match");
        }
        if (user.provider !== user_enum_1.providerEnum.SYSTEM || !user.password) {
            throw new error_response_1.BadRequestError("Please login with your social provider");
        }
        if (!user.isEmailVerified) {
            throw new error_response_1.ForbiddenError("Please verify your email first");
        }
        return this.generateTokens(user);
    }
    generateTokens(user) {
        const signature = this.tokenService.getSignature({
            signatureLevel: user.role === user_enum_1.roleEnum.ADMIN ? user_enum_1.signatureEnum.ADMIN : user_enum_1.signatureEnum.USER,
        });
        const payload = { sub: String(user._id), email: user.email, role: user.role };
        const accessToken = this.tokenService.generateToken({
            payload,
            secretKey: signature.accessSignature,
            options: {
                expiresIn: signature.accessExpiresIn,
                jwtid: crypto_1.default.randomUUID(),
            },
        });
        const refreshToken = this.tokenService.generateToken({
            payload,
            secretKey: signature.refreshSignature,
            options: {
                expiresIn: signature.refreshExpiresIn,
                jwtid: crypto_1.default.randomUUID(),
            },
        });
        return { accessToken, refreshToken };
    }
    async verifyEmail(email, otp) {
        console.log("VERIFY:", { email, otp, hashedOtp: await this.redisService.getRedis(`otp:${email}`) });
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user) {
            throw new error_response_1.NotFoundError("User not found");
        }
        if (user.isEmailVerified) {
            throw new error_response_1.ConflictError("Email already verified");
        }
        const hashedOtp = await this.redisService.getRedis(`otp:${normalizedEmail}`);
        if (!hashedOtp) {
            throw new error_response_1.NotFoundError("OTP not found or expired");
        }
        const isOtpMatch = await (0, hash_security_1.compareHash)(otp, hashedOtp);
        if (!isOtpMatch) {
            throw new error_response_1.ConflictError("Invalid OTP");
        }
        user.isEmailVerified = true;
        await user.save();
        await this.redisService.deleteRedis(`otp:${normalizedEmail}`);
        return { email: user.email, isEmailVerified: true };
    }
    async refresh(authorization) {
        const { user } = await this.tokenService.decodedToken({
            authrization: authorization,
            tokenType: user_enum_1.TokenTypeEnum.REFRESH,
        });
        return this.generateTokens(user);
    }
    async logout(authorization) {
        const { decoded } = await this.tokenService.decodedToken({
            authrization: authorization,
            tokenType: user_enum_1.TokenTypeEnum.ACCESS,
        });
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
            await this.redisService.setRedis({
                key: this.redisService.revokeTokenKey({ userId: decoded.sub, jti: decoded.jti }),
                value: "revoked",
                ttl,
            });
        }
        console.log("LOGOUT DEBUG:", { ttl });
        return true;
    }
    async forgotPassword(email) {
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user)
            throw new error_response_1.NotFoundError("Email not found");
        const otp = crypto_1.default.randomInt(100000, 999999).toString();
        const hashedOtp = await (0, hash_security_1.generateHash)(otp);
        await this.redisService.setRedis({
            key: `reset:${normalizedEmail}`,
            value: hashedOtp,
            ttl: 60 * 5,
        });
        await nodemailer_1.default.sendEmail({
            to: normalizedEmail,
            subject: "Reset Password OTP",
            text: `Your password reset OTP is ${otp}`,
        });
        return { email: normalizedEmail };
    }
    async resetPassword(email, otp, newPassword) {
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user)
            throw new error_response_1.NotFoundError("User not found");
        const hashedOtp = await this.redisService.getRedis(`reset:${normalizedEmail}`);
        if (!hashedOtp)
            throw new error_response_1.NotFoundError("OTP not found or expired");
        const isOtpMatch = await (0, hash_security_1.compareHash)(otp, hashedOtp);
        if (!isOtpMatch)
            throw new error_response_1.ConflictError("Invalid OTP");
        user.password = await (0, hash_security_1.generateHash)(newPassword);
        await user.save();
        await this.redisService.deleteRedis(`reset:${normalizedEmail}`);
        return { email: normalizedEmail };
    }
    async loginWithGoogle(idToken) {
        const googleClient = new google_auth_library_1.OAuth2Client(config_service_1.GOOGLE_CLIENT_ID);
        const ticket = await googleClient.verifyIdToken({ idToken, audience: config_service_1.GOOGLE_CLIENT_ID });
        const payload = ticket.getPayload();
        if (!payload?.sub || !payload.email || !payload.email_verified) {
            throw new error_response_1.BadRequestError("Invalid Google token");
        }
        const email = payload.email.toLowerCase();
        let user = await this.userRepository.findOneDocument({ email });
        if (user) {
            if (user.provider !== user_enum_1.providerEnum.GOOGLE) {
                throw new error_response_1.ConflictError("This email is registered with a password, please login normally");
            }
        }
        else {
            user = await this.userRepository.createDocument({
                firstName: payload.given_name || "User",
                lastName: payload.family_name || "Google",
                email,
                googleSub: payload.sub,
                provider: user_enum_1.providerEnum.GOOGLE,
                isEmailVerified: true,
            });
        }
        return this.generateTokens(user);
    }
}
exports.default = new AuthService();
