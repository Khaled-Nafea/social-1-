"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CORS_ORIGIN = exports.REDIS_URL = exports.USER_PASSWORD = exports.USER_EMAIL = exports.GOOGLE_CLIENT_ID = exports.JWT_EXPIRES_IN_REFRESH = exports.JWT_EXPIRES_IN_ACCESS = exports.JWT_ADMIN_SECRET_REFRESH = exports.JWT_ADMIN_SECRET_ACCESS = exports.JWT_USER_SECRET_REFRESH = exports.JWT_USER_SECRET_ACCESS = exports.SECRET_KEY = exports.SALT_ROUND = exports.DB_URI = exports.PORT = void 0;
const node_path_1 = require("node:path");
const dotenv_1 = __importDefault(require("dotenv"));
const envPath = {
    development: `dev.env`,
    production: `prod.env`,
};
dotenv_1.default.config({ path: (0, node_path_1.resolve)(`./config/${envPath.development}`) });
const getEnv = (key) => {
    const value = process.env[key];
    if (!value)
        throw new Error(`Missing environment variable: ${key}`);
    return value;
};
exports.PORT = process.env.PORT || 5000;
exports.DB_URI = getEnv("DB_URI");
exports.SALT_ROUND = process.env.SALT_ROUND || "10";
exports.SECRET_KEY = getEnv("SECRET_KEY");
// User JWT
exports.JWT_USER_SECRET_ACCESS = getEnv("JWT_USER_SECRET_ACCESS");
exports.JWT_USER_SECRET_REFRESH = getEnv("JWT_USER_SECRET_REFRESH");
// Admin JWT
exports.JWT_ADMIN_SECRET_ACCESS = getEnv("JWT_ADMIN_SECRET_ACCESS");
exports.JWT_ADMIN_SECRET_REFRESH = getEnv("JWT_ADMIN_SECRET_REFRESH");
// General JWT
exports.JWT_EXPIRES_IN_ACCESS = process.env.JWT_EXPIRES_IN_ACCESS || "1h";
exports.JWT_EXPIRES_IN_REFRESH = process.env.JWT_EXPIRES_IN_REFRESH || "1d";
// Google OAuth
exports.GOOGLE_CLIENT_ID = getEnv("GOOGLE_CLIENT_ID");
// Email
exports.USER_EMAIL = getEnv("USER_EMAIL");
exports.USER_PASSWORD = getEnv("USER_PASSWORD");
// Redis
exports.REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
// CORS
exports.CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";
