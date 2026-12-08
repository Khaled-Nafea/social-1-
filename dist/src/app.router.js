"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntailizationMiddleware = exports.IntailizationController = void 0;
const express_1 = __importDefault(require("express"));
const index_js_1 = require("./Modules/index.js");
const connection_js_1 = __importDefault(require("./DB/connection.js"));
const redis_connection_js_1 = require("./DB/redis.connection.js");
const global_errorHandler_js_1 = require("./Middleware/global_errorHandler.js");
const IntailizationController = async (app) => {
    await (0, connection_js_1.default)();
    await (0, redis_connection_js_1.redisConnection)();
    app.get("/", (_req, res) => {
        res.send("Hello World!");
    });
    app.use("/v1/auth", index_js_1.authRouter);
    app.use("/v1/users", index_js_1.userRouter);
    app.use((_req, res) => {
        res.status(404).json({ message: "Router not found" });
    });
    app.use(global_errorHandler_js_1.globalErrorHandler);
};
exports.IntailizationController = IntailizationController;
const IntailizationMiddleware = async (app) => {
    app.use(express_1.default.json());
};
exports.IntailizationMiddleware = IntailizationMiddleware;
