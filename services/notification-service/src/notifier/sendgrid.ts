// src/notifier/sendgrid.ts
import sgMail from "@sendgrid/mail";
import { Notifier } from "./index";

export class SendGridNotifier implements Notifier {
  constructor(apiKey: string, private fromEmail: string) {
    sgMail.setApiKey(apiKey);
  }

  async sendEmail(to: string, subject: string, text: string, html?: string) {
    const msg: any = {
      to,
      from: this.fromEmail,
      subject,
      text
    };
    if (html) msg.html = html;
    await sgMail.send(msg);
  }

  async sendPush(_userId: string, _payload: any) {
    // placeholder: integrate Firebase Admin SDK if needed
    return;
  }

  async sendWebhook(_url: string, _payload: any) {
    // placeholder: implement fetch/axios call if needed
    return;
  }
}
