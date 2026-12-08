import { USER_EMAIL, USER_PASSWORD } from "../../../config/config.service.js";
import nodemailer, { Transporter, SendMailOptions } from "nodemailer";

export class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: USER_EMAIL, pass: USER_PASSWORD },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  async sendEmail({ to = "", subject = "", text = "", html = "", cc = "", bcc = "", attachments = [] }: SendMailOptions): Promise<void> {
    const info = await this.transporter.sendMail({
      from: `"Khaled Nafea" <${USER_EMAIL}>`,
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

export default new EmailService();