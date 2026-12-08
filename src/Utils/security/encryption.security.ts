import crypto from "crypto";
import { SECRET_KEY } from "../../../config/config.service.js";
import { BadRequestError } from "../response/error.response.js";

export default class EncryptionService {
    private static readonly ALGORITHM = "aes-256-gcm";
    private static readonly IV_LENGTH = 12;
    private readonly key: Buffer;

    constructor(secret: string) {
        if (!secret) throw new Error("Encryption secret is required");
        this.key = crypto.createHash("sha256").update(secret).digest();
    }

    encrypt(text: string): string {
        const iv = crypto.randomBytes(EncryptionService.IV_LENGTH);
        const cipher = crypto.createCipheriv(EncryptionService.ALGORITHM, this.key, iv);

        const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
        const tag = cipher.getAuthTag();

        return [iv, tag, encrypted].map((b) => b.toString("hex")).join(":");
    }

    decrypt(payload: string): string {
        const [ivHex, tagHex, dataHex] = payload.split(":");
        if (ivHex === undefined || tagHex === undefined || dataHex === undefined) {
            throw new BadRequestError("Invalid encrypted payload");
        }

        try {
            const decipher = crypto.createDecipheriv(
                EncryptionService.ALGORITHM,
                this.key,
                Buffer.from(ivHex, "hex")
            );
            decipher.setAuthTag(Buffer.from(tagHex, "hex"));

            return Buffer.concat([
                decipher.update(Buffer.from(dataHex, "hex")),
                decipher.final(),
            ]).toString("utf8");
        } catch {
            throw new BadRequestError("Decryption failed: data is corrupted or tampered");
        }
    }
}

 

