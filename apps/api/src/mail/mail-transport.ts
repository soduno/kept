import { Injectable, Logger } from "@nestjs/common";
import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { SMTP_TLS_PORT } from "./mail.constants.js";

export interface OutgoingMail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function smtpTransport() {
  if (!env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === SMTP_TLS_PORT,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS ?? "" } : undefined,
  });
}

/** Sends through SMTP; without SMTP_HOST the mail goes to the API log, so links still work locally. */
@Injectable()
export class MailTransport {
  private readonly logger = new Logger(MailTransport.name);
  private readonly smtp = smtpTransport();

  async send(mail: OutgoingMail): Promise<void> {
    if (!this.smtp) {
      this.logger.log(`${mail.subject} for ${mail.to}:\n${mail.text}`);
      return;
    }
    await this.smtp.sendMail({ from: env.MAIL_FROM ?? undefined, ...mail });
  }
}
