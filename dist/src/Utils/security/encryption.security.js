"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = __importDefault(require("crypto"));
const error_response_js_1 = require("../response/error.response.js");
class EncryptionService {
    static ALGORITHM = "aes-256-gcm";
    static IV_LENGTH = 12;
    key;
    constructor(secret) {
        if (!secret)
            throw new Error("Encryption secret is required");
        this.key = crypto_1.default.createHash("sha256").update(secret).digest();
    }
    encrypt(text) {
        const iv = crypto_1.default.randomBytes(EncryptionService.IV_LENGTH);
        const cipher = crypto_1.default.createCipheriv(EncryptionService.ALGORITHM, this.key, iv);
        const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
        const tag = cipher.getAuthTag();
        return [iv, tag, encrypted].map((b) => b.toString("hex")).join(":");
    }
    decrypt(payload) {
        const [ivHex, tagHex, dataHex] = payload.split(":");
        if (ivHex === undefined || tagHex === undefined || dataHex === undefined) {
            throw new error_response_js_1.BadRequestError("Invalid encrypted payload");
        }
        try {
            const decipher = crypto_1.default.createDecipheriv(EncryptionService.ALGORITHM, this.key, Buffer.from(ivHex, "hex"));
            decipher.setAuthTag(Buffer.from(tagHex, "hex"));
            return Buffer.concat([
                decipher.update(Buffer.from(dataHex, "hex")),
                decipher.final(),
            ]).toString("utf8");
        }
        catch {
            throw new error_response_js_1.BadRequestError("Decryption failed: data is corrupted or tampered");
        }
    }
}
exports.default = EncryptionService;
