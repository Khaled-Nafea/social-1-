"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const redis_connection_js_1 = require("./redis.connection.js");
class RedisService {
    revokeTokenKeyPrefix = (userId) => {
        return `user:revoke_token:${userId}`;
    };
    revokeTokenKey = ({ userId, jti }) => {
        return `${this.revokeTokenKeyPrefix(userId)}:${jti}`;
    };
    setRedis = async ({ key, value, ttl = 0 }) => {
        try {
            const data = typeof value === 'string' ? value : JSON.stringify(value);
            if (ttl) {
                await redis_connection_js_1.redisClient.set(key, data, { expiration: { type: 'EX', value: ttl } });
            }
            else {
                await redis_connection_js_1.redisClient.set(key, data);
            }
        }
        catch (error) {
            console.error('Redis set error:', error);
        }
    };
    getRedis = async (key) => {
        try {
            return await redis_connection_js_1.redisClient.get(key);
        }
        catch (error) {
            console.error('Redis get error:', error);
            return null;
        }
    };
    updateRedis = async ({ key, value, ttl = 0 }) => {
        try {
            const isExists = await redis_connection_js_1.redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            const data = typeof value === 'string' ? value : JSON.stringify(value);
            if (ttl) {
                await redis_connection_js_1.redisClient.set(key, data, { expiration: { type: 'EX', value: ttl } });
            }
            else {
                await redis_connection_js_1.redisClient.set(key, data);
            }
        }
        catch (error) {
            console.error('Redis update error:', error);
        }
    };
    deleteRedis = async (key) => {
        try {
            const isExists = await redis_connection_js_1.redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            await redis_connection_js_1.redisClient.del(key);
        }
        catch (error) {
            console.error('Redis delete error:', error);
        }
    };
    expireRedis = async ({ key, ttl }) => {
        try {
            const isExists = await redis_connection_js_1.redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            await redis_connection_js_1.redisClient.expire(key, ttl);
        }
        catch (error) {
            console.error('Redis expire error:', error);
        }
    };
    ttlRedis = async (key) => {
        try {
            const isExists = await redis_connection_js_1.redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            return await redis_connection_js_1.redisClient.ttl(key);
        }
        catch (error) {
            console.error('Redis ttl error:', error);
        }
    };
    keysRedis = async (pattern) => {
        try {
            return await redis_connection_js_1.redisClient.keys(pattern);
        }
        catch (error) {
            console.error('Redis keys error:', error);
        }
    };
}
exports.RedisService = RedisService;
