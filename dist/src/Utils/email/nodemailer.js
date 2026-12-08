"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const config_service_js_1 = require("../../../config/config.service.js");
const nodemailer_1 = __importDefault(require("nodemailer"));
class EmailService {
    transporter;
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true,
            auth: { user: config_service_js_1.USER_EMAIL, pass: config_service_js_1.USER_PASSWORD },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
        });
    }
    async sendEmail({ to = "", subject = "", text = "", html = "", cc = "", bcc = "", attachments = [] }) {
        const info = await this.transporter.sendMail({
            from: `"Khaled Nafea" <${config_service_js_1.USER_EMAIL}>`,
            to,
            subject,
            text,
            html,
            cc,
            bcc,
            attachments,
        });
    }
}
exports.EmailService = EmailService;
exports.default = new EmailService();
