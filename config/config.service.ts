import { resolve } from "node:path";
import dotenv from "dotenv";

const envPath = {
    development: `dev.env`,
    production: `prod.env`,
};

dotenv.config({ path: resolve(`./config/${envPath.development}`) });

const getEnv = (key: string): string => {
    const value = process.env[key];
    if (!value) throw new Error(`Missing environment variable: ${key}`);
    return value;
};

export const PORT = process.env.PORT || 5000;
export const DB_URI = getEnv("DB_URI");
export const SALT_ROUND = process.env.SALT_ROUND || "10";
export const SECRET_KEY = getEnv("SECRET_KEY");

// User JWT
export const JWT_USER_SECRET_ACCESS = getEnv("JWT_USER_SECRET_ACCESS");
export const JWT_USER_SECRET_REFRESH = getEnv("JWT_USER_SECRET_REFRESH");

// Admin JWT
export const JWT_ADMIN_SECRET_ACCESS = getEnv("JWT_ADMIN_SECRET_ACCESS");
export const JWT_ADMIN_SECRET_REFRESH = getEnv("JWT_ADMIN_SECRET_REFRESH");

// General JWT
export const JWT_EXPIRES_IN_ACCESS = process.env.JWT_EXPIRES_IN_ACCESS || "1h";
export const JWT_EXPIRES_IN_REFRESH = process.env.JWT_EXPIRES_IN_REFRESH || "1d";

// Google OAuth
export const GOOGLE_CLIENT_ID = getEnv("GOOGLE_CLIENT_ID");

// Email
export const USER_EMAIL = getEnv("USER_EMAIL");
export const USER_PASSWORD = getEnv("USER_PASSWORD");

// Redis
export const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// CORS
export const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";