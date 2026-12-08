"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const config_service_js_1 = require("../../config/config.service.js");
const connectDB = async () => {
    try {
        mongoose_1.default.connection.on("connected", () => {
            console.log("MongoDB connected");
        });
        await mongoose_1.default.connect(config_service_js_1.DB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
    }
    catch (error) {
        console.log(error);
    }
};
exports.default = connectDB;
