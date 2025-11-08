import { Resend } from "resend";

export class EmailService {
  private resend: Resend;
  private sourceMail: string;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
    this.sourceMail = process.env.SOURCE_MAILLING_ADDRESS || "";
  }

  async sendEmail(to: string, subject: string, html: string) {

    await this.resend.emails.send({
      from: this.sourceMail,
      to,
      subject,
      html,
    });
  }
}