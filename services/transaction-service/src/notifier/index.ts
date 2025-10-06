export interface Notifier {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
  sendPush(userId: string, payload: any): Promise<void>;
  sendWebhook(url: string, payload: any): Promise<void>;
}
