import { RedisArgument } from "redis";
import { redisClient } from "./redis.connection.js";

export class RedisService {


    revokeTokenKeyPrefix = (userId: string) => {
        return `user:revoke_token:${userId}`;
    };

    revokeTokenKey = ({ userId, jti }: { userId: string; jti: string }) => {
        return `${this.revokeTokenKeyPrefix(userId)}:${jti}`;
    };

    setRedis = async ({ key, value, ttl = 0 }: { key: RedisArgument; value: number | RedisArgument; ttl?: number }) => {
        try {
            const data = typeof value === 'string' ? value : JSON.stringify(value);
            if (ttl) {
                await redisClient.set(key, data, { expiration: { type: 'EX', value: ttl } });
            } else {
                await redisClient.set(key, data);
            }
        } catch (error) {
            console.error('Redis set error:', error);
        }
    };

    getRedis = async (key: RedisArgument): Promise<string | null> => {
        try {
            return await redisClient.get(key);
        } catch (error) {
            console.error('Redis get error:', error);
            return null;
        }
    };

    updateRedis = async ({ key, value, ttl = 0 }: { key: RedisArgument; value: string | RedisArgument; ttl?: number }) => {
        try {
            const isExists = await redisClient.exists(key);
            if (!isExists) {
                return null;
            }

            const data = typeof value === 'string' ? value : JSON.stringify(value);
            if (ttl) {
                await redisClient.set(key, data, { expiration: { type: 'EX', value: ttl } });
            } else {
                await redisClient.set(key, data);
            }
        } catch (error) {
            console.error('Redis update error:', error);
        }
    };

    deleteRedis = async (key: RedisArgument) => {
        try {
            const isExists = await redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            await redisClient.del(key);
        } catch (error) {
            console.error('Redis delete error:', error);
        }
    };

    expireRedis = async ({ key, ttl }: { key: RedisArgument; ttl: number }) => {
        try {
            const isExists = await redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            await redisClient.expire(key, ttl);
        } catch (error) {
            console.error('Redis expire error:', error);
        }
    };

    ttlRedis = async (key: RedisArgument) => {
        try {
            const isExists = await redisClient.exists(key);
            if (!isExists) {
                return null;
            }
            return await redisClient.ttl(key);
        } catch (error) {
            console.error('Redis ttl error:', error);
        }
    };

    keysRedis = async (pattern: RedisArgument) => {
        try {
            return await redisClient.keys(pattern);
        } catch (error) {
            console.error('Redis keys error:', error);
        }
    };

}