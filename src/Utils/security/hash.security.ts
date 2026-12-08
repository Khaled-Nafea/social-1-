import bcrypt from "bcrypt";
import argon2 from "argon2";
import { SALT_ROUND } from "../../../config/config.service.js";
import { HashEnum } from "../enums/security.enum.js";
import { BadRequestError } from "../response/error.response.js";

interface HashStrategy {
    hash(plainText: string, saltRound: number): Promise<string>;
    compare(plainText: string, hash: string): Promise<boolean>;
}

class BcryptStrategy implements HashStrategy {
    hash(plainText: string, saltRound: number) {
        return bcrypt.hash(plainText, saltRound);
    }
    compare(plainText: string, hash: string) {
        return bcrypt.compare(plainText, hash);
    }
}

class Argon2Strategy implements HashStrategy {
    hash(plainText: string) {
        return argon2.hash(plainText);
    }
    async compare(plainText: string, hash: string) {
        try {
            return await argon2.verify(hash, plainText);
        } catch {
            return false; 
        }
    }
}

export class HashService {
    private readonly strategies = new Map<string, HashStrategy>([
        [HashEnum.Bcrypt, new BcryptStrategy()],
        [HashEnum.Argon2, new Argon2Strategy()],
    ]);

    constructor(private readonly defaultSaltRound = 10) {}

    private getStrategy(algorithm: string): HashStrategy {
        const strategy = this.strategies.get(algorithm);
        if (!strategy) throw new BadRequestError("Unsupported hash algorithm");
        return strategy;
    }

    generate(
        plainText: string,
        saltRound = this.defaultSaltRound,
        algorithm: string = HashEnum.Bcrypt
    ): Promise<string> {
        return this.getStrategy(algorithm).hash(plainText, saltRound);
    }

    compare(
        plainText: string,
        hash: string,
        algorithm: string = HashEnum.Bcrypt
    ): Promise<boolean> {
        return this.getStrategy(algorithm).compare(plainText, hash);
    }
}

const hashService = new HashService(Number(SALT_ROUND) || 10);


export const generateHash = (plainText: string, saltRound?: number, algorithm?: string) =>
    hashService.generate(plainText, saltRound, algorithm);

export const compareHash = (plainText: string, cipherText: string, algorithm?: string) =>
    hashService.compare(plainText, cipherText, algorithm);