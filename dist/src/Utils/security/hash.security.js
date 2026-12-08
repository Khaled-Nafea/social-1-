"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareHash = exports.generateHash = exports.HashService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const argon2_1 = __importDefault(require("argon2"));
const config_service_js_1 = require("../../../config/config.service.js");
const security_enum_js_1 = require("../enums/security.enum.js");
const error_response_js_1 = require("../response/error.response.js");
class BcryptStrategy {
    hash(plainText, saltRound) {
        return bcrypt_1.default.hash(plainText, saltRound);
    }
    compare(plainText, hash) {
        return bcrypt_1.default.compare(plainText, hash);
    }
}
class Argon2Strategy {
    hash(plainText) {
        return argon2_1.default.hash(plainText);
    }
    async compare(plainText, hash) {
        try {
            return await argon2_1.default.verify(hash, plainText);
        }
        catch {
            return false;
        }
    }
}
class HashService {
    defaultSaltRound;
    strategies = new Map([
        [security_enum_js_1.HashEnum.Bcrypt, new BcryptStrategy()],
        [security_enum_js_1.HashEnum.Argon2, new Argon2Strategy()],
    ]);
    constructor(defaultSaltRound = 10) {
        this.defaultSaltRound = defaultSaltRound;
    }
    getStrategy(algorithm) {
        const strategy = this.strategies.get(algorithm);
        if (!strategy)
            throw new error_response_js_1.BadRequestError("Unsupported hash algorithm");
        return strategy;
    }
    generate(plainText, saltRound = this.defaultSaltRound, algorithm = security_enum_js_1.HashEnum.Bcrypt) {
        return this.getStrategy(algorithm).hash(plainText, saltRound);
    }
    compare(plainText, hash, algorithm = security_enum_js_1.HashEnum.Bcrypt) {
        return this.getStrategy(algorithm).compare(plainText, hash);
    }
}
exports.HashService = HashService;
const hashService = new HashService(Number(config_service_js_1.SALT_ROUND) || 10);
const generateHash = (plainText, saltRound, algorithm) => hashService.generate(plainText, saltRound, algorithm);
exports.generateHash = generateHash;
const compareHash = (plainText, cipherText, algorithm) => hashService.compare(plainText, cipherText, algorithm);
exports.compareHash = compareHash;
