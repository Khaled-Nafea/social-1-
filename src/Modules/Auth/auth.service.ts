import { generateHash, compareHash } from './../../Utils/security/hash.security';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../Utils/response/error.response';
import { UserRepository } from './../../DB/DB.repository';
import { SignupDto } from "./signup.dto";
import EncryptionService from "../../Utils/security/encryption.security";
import crypto from 'crypto';
import EmailService from '../../Utils/email/nodemailer';
import { RedisService } from '../../DB/redis.service';
import { TokenService } from '../../Utils/token/token';
import { GOOGLE_CLIENT_ID, SECRET_KEY } from '../../../config/config.service';
import jwt, { SignOptions } from 'jsonwebtoken';
import { IUser } from '../../Utils/types/user.types';
import { providerEnum, roleEnum, signatureEnum, TokenTypeEnum } from '../../Utils/enums/user.enum';
import { OAuth2Client } from 'google-auth-library';

class AuthService {
    private userRepository = new UserRepository();
    private encryptionService = new EncryptionService(process.env.SECRET_KEY as string);
    private redisService = new RedisService();
    private tokenService = new TokenService();

    async signup(body: SignupDto) {
        const { firstName, lastName, email, password, phone, age, gender } = body;

        const isEmailExist = await this.userRepository.findOneDocument({ email });
        if (isEmailExist) {
            throw new ConflictError("Email already exists");
        }

        let phoneEncryption;
        if (phone) {
            phoneEncryption = this.encryptionService.encrypt(phone);
        }
        const hashedPassword = await generateHash(password);

        const user = { firstName, lastName, email, password: hashedPassword, phone: phoneEncryption, age, gender };
        const createdUser = await this.userRepository.createDocument(user);
        await this.SendEmail(email);

        return createdUser;
    }

    async SendEmail(email: string) {
        const otp = crypto.randomInt(100000, 999999).toString();
        const hashedOtp = await generateHash(otp);

        await EmailService.sendEmail({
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

    async signin(body: { email: string, password: string }) {
        const { email, password } = body;
        const user = await this.userRepository.findOneDocument({ email });
        if (!user) {
            throw new NotFoundError("Email not found");
        }
        const isPasswordMatch = await compareHash(password, user.password);
        if (!isPasswordMatch) {
            throw new ConflictError("Password not match");
        }

        if (user.provider !== providerEnum.SYSTEM || !user.password) {
            throw new BadRequestError("Please login with your social provider");
        }
        if (!user.isEmailVerified) {
            throw new ForbiddenError("Please verify your email first");
        }

        return this.generateTokens(user);
    }

    generateTokens(user: Partial<IUser>) {
        const signature = this.tokenService.getSignature({
            signatureLevel: user.role === roleEnum.ADMIN ? signatureEnum.ADMIN : signatureEnum.USER,
        });

        const payload = { sub: String(user._id), email: user.email, role: user.role };

        const accessToken = this.tokenService.generateToken({
            payload,
            secretKey: signature.accessSignature!,
            options: {
                expiresIn: signature.accessExpiresIn as SignOptions["expiresIn"],
                jwtid: crypto.randomUUID(),
            },
        });

        const refreshToken = this.tokenService.generateToken({
            payload,
            secretKey: signature.refreshSignature!,
            options: {
                expiresIn: signature.refreshExpiresIn as SignOptions["expiresIn"],
                jwtid: crypto.randomUUID(),
            },
        });

        return { accessToken, refreshToken };
    }

    async verifyEmail(email: string, otp: string) {
        console.log("VERIFY:", { email, otp, hashedOtp: await this.redisService.getRedis(`otp:${email}`) });
        const normalizedEmail = email.toLowerCase().trim();

        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user) {
            throw new NotFoundError("User not found");
        }
        if (user.isEmailVerified) {
            throw new ConflictError("Email already verified");
        }

        const hashedOtp = await this.redisService.getRedis(`otp:${normalizedEmail}`);
        if (!hashedOtp) {
            throw new NotFoundError("OTP not found or expired");
        }

        const isOtpMatch = await compareHash(otp, hashedOtp);
        if (!isOtpMatch) {
            throw new ConflictError("Invalid OTP");
        }

        user.isEmailVerified = true;
        await user.save();
        await this.redisService.deleteRedis(`otp:${normalizedEmail}`);

        return { email: user.email, isEmailVerified: true };
    }

    async refresh(authorization: string) {
        const { user } = await this.tokenService.decodedToken({
            authrization: authorization,
            tokenType: TokenTypeEnum.REFRESH,
        });
        return this.generateTokens(user);
    }

    async logout(authorization: string) {
    const { decoded } = await this.tokenService.decodedToken({
        authrization: authorization,
        tokenType: TokenTypeEnum.ACCESS,
    });
    const ttl = (decoded.exp as number) - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
        await this.redisService.setRedis({
            key: this.redisService.revokeTokenKey({ userId: decoded.sub!, jti: decoded.jti! }),
            value: "revoked",
            ttl,
        });
    }
    console.log("LOGOUT DEBUG:", { ttl });
    return true;
    }

    async forgotPassword(email: string) {
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user) throw new NotFoundError("Email not found");

        const otp = crypto.randomInt(100000, 999999).toString();
        const hashedOtp = await generateHash(otp);

        await this.redisService.setRedis({
            key: `reset:${normalizedEmail}`,
            value: hashedOtp,
            ttl: 60 * 5,
        });

        await EmailService.sendEmail({
            to: normalizedEmail,
            subject: "Reset Password OTP",
            text: `Your password reset OTP is ${otp}`,
        });

        return { email: normalizedEmail };
    }

    async resetPassword(email: string, otp: string, newPassword: string) {
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepository.findOneDocument({ email: normalizedEmail });
        if (!user) throw new NotFoundError("User not found");

        const hashedOtp = await this.redisService.getRedis(`reset:${normalizedEmail}`);
        if (!hashedOtp) throw new NotFoundError("OTP not found or expired");

        const isOtpMatch = await compareHash(otp, hashedOtp);
        if (!isOtpMatch) throw new ConflictError("Invalid OTP");

        user.password = await generateHash(newPassword);
        await user.save();
        await this.redisService.deleteRedis(`reset:${normalizedEmail}`);

        return { email: normalizedEmail };
    }

    async loginWithGoogle(idToken: string) {
    const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);
    const ticket = await googleClient.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email || !payload.email_verified) {
        throw new BadRequestError("Invalid Google token");
    }

    const email = payload.email.toLowerCase();
    let user = await this.userRepository.findOneDocument({ email });

    if (user) {
        if (user.provider !== providerEnum.GOOGLE) {
            throw new ConflictError("This email is registered with a password, please login normally");
        }
    } else {
        user = await this.userRepository.createDocument({
            firstName: payload.given_name || "User",
            lastName: payload.family_name || "Google",
            email,
            googleSub: payload.sub,
            provider: providerEnum.GOOGLE,
            isEmailVerified: true,
        });
    }

    return this.generateTokens(user);
}
}

export default new AuthService();