"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_js_1 = __importDefault(require("./auth.service.js"));
const response_formater_middleware_js_1 = require("../../Middleware/response_formater_middleware.js");
const router = (0, express_1.Router)();
router.post('/signup', (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const user = await auth_service_js_1.default.signup(req.body);
    return { message: 'User created successfully', data: user };
}));
router.post(`/signin`, (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const user = await auth_service_js_1.default.signin(req.body);
    return { message: 'User logged in successfully', data: user };
}));
router.patch(`/verify-email`, (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const { email, otp } = req.body;
    const result = await auth_service_js_1.default.verifyEmail(email, otp);
    return { message: 'Email verified successfully', data: result };
}));
router.post('/refresh', (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const tokens = await auth_service_js_1.default.refresh(req.headers.authorization);
    return { message: 'Tokens refreshed', data: tokens };
}));
router.post('/logout', (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    await auth_service_js_1.default.logout(req.headers.authorization);
    return { message: 'Logged out successfully' };
}));
router.patch('/forgot-password', (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const result = await auth_service_js_1.default.forgotPassword(req.body.email);
    return { message: 'OTP sent to your email', data: result };
}));
router.patch('/reset-password', (0, response_formater_middleware_js_1.responseFormater)(async (req, res) => {
    const { email, otp, newPassword } = req.body;
    const result = await auth_service_js_1.default.resetPassword(email, otp, newPassword);
    return { message: 'Password reset successfully', data: result };
}));
exports.default = router;
