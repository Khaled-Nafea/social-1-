"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisConnection = exports.redisClient = void 0;
const redis_1 = require("redis");
const config_service_js_1 = require("../../config/config.service.js");
exports.redisClient = (0, redis_1.createClient)({
    url: config_service_js_1.REDIS_URL,
});
const redisConnection = async () => {
    try {
        await exports.redisClient.connect();
        console.log('Redis connected successfully');
    }
    catch (error) {
        console.error('Redis connection error:', error);
    }
};
exports.redisConnection = redisConnection;
