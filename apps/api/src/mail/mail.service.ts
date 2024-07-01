import { Injectable, Logger } from "@nestjs/common";
import { actionMail } from "./action-mail.js";
import { ACTIVATION_MAIL, PASSWORD_RESET_MAIL } from "./mail.constants.js";
import { MailTransport, type OutgoingMail } from "./mail-transport.js";

/**
 * Mails are sent after the response, so a failure is logged and never thrown: the user can ask
 * for the mail again.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly transport: MailTransport) {}

  async sendActivation(to: string, link: string): Promise<void> {
    await this.send(actionMail(to, ACTIVATION_MAIL, link));
  }

  async sendPasswordReset(to: string, link: string): Promise<void> {
    await this.send(actionMail(to, PASSWORD_RESET_MAIL, link));
  }

  async sendBookingConfirmation(to: string, title: string, startsAt: Date): Promise<void> {
    this.logger.log(`Booking confirmation for ${to}: ${title} at ${startsAt.toISOString()}`);
  }

  async sendInvoice(to: string, number: string): Promise<void> {
    this.logger.log(`Invoice ${number} for ${to}`);
  }

  private async send(mail: OutgoingMail): Promise<void> {
    try {
      await this.transport.send(mail);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`"${mail.subject}" to ${mail.to} was not sent: ${reason}`);
    }
  }
}
