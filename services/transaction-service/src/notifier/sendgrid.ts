import sgMail from "@sendgrid/mail";
import { Notifier } from "./index";
sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export const SendGridNotifier: Notifier = {
  async sendEmail(to, subject, body){
    await sgMail.send({ to, from: process.env.NO_REPLY_EMAIL!, subject, text: body });
  },
  async sendPush(_userId, _payload) { /* use Firebase Admin SDK */ },
  async sendWebhook(url, payload) {
    // simple POST
    await fetch(url, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
  }
};
