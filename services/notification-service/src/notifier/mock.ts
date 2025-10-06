// src/notifier/mock.ts
import { Notifier } from "./index";

export class MockNotifier implements Notifier {
  public sent: Array<{ to: string; subject: string; text: string }> = [];

  async sendEmail(to: string, subject: string, text: string) {
    // push to memory log (useful for tests)
    this.sent.push({ to, subject, text });
    console.log(`[MockNotifier] sendEmail -> ${to} | ${subject}`);
  }

  async sendPush(userId: string, payload: any) {
    console.log(`[MockNotifier] sendPush -> ${userId}`, payload);
  }

  async sendWebhook(url: string, payload: any) {
    console.log(`[MockNotifier] sendWebhook -> ${url}`, payload);
  }
}
