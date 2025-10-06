// src/notifier/index.ts
import { SendGridNotifier } from "./sendgrid";
import { MockNotifier } from "./mock";

export interface Notifier {
  sendEmail(to: string, subject: string, text: string, html?: string): Promise<void>;
  sendPush?(userId: string, payload: any): Promise<void>;
  sendWebhook?(url: string, payload: any): Promise<void>;
}

/**
 * Factory: choose SendGrid when SENDGRID_API_KEY is present, otherwise return MockNotifier.
 */
export function createNotifier(): Notifier {
  if (process.env.SENDGRID_API_KEY) {
    return new SendGridNotifier(process.env.SENDGRID_API_KEY, process.env.NO_REPLY_EMAIL || "no-reply@example.com");
  }
  return new MockNotifier();
}
