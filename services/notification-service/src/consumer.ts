// src/consumer.ts
import { consumer } from "./kafka/client";
import { createNotifier } from "./notifier";
import { EachMessagePayload } from "kafkajs";

const notifier = createNotifier();

function safeParse(buf: any) {
  try { return JSON.parse(buf.toString()); } catch { return null; }
}

export async function startConsumer() {
  await consumer.subscribe({ topic: "transfer.completed", fromBeginning: false });
  await consumer.subscribe({ topic: "transfer.failed", fromBeginning: false });

  await consumer.run({
    eachMessage: async (payload: EachMessagePayload) => {
      const { topic, message } = payload;
      if (!message.value) return;
      const event = safeParse(message.value);
      if (!event) return;

      try {
        if (topic === "transfer.completed") {
          // Expect payload: { txId, fromWalletId, toWalletId, amount, ... maybe fromEmail/toEmail }
          const fromEmail = event.fromEmail || event.from?.email;
          const toEmail = event.toEmail || event.to?.email;
          const amount = event.amount;

          if (fromEmail) {
            await notifier.sendEmail(fromEmail, "Transfer sent", `You sent ${amount}`);
          }
          if (toEmail) {
            await notifier.sendEmail(toEmail, "Transfer received", `You received ${amount}`);
          }
        } else if (topic === "transfer.failed") {
          const toEmail = event.payload?.fromEmail || event.payload?.from?.email;
          if (toEmail) {
            await notifier.sendEmail(toEmail, "Transfer failed", `Transfer ${event.txId} failed: ${event.error}`);
          }
        }
      } catch (err:any) {
        console.error("Notification error:", err);
      }
    }
  });
}

