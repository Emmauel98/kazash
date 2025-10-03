import { consumer } from "./kafka-client";
import { Wallet } from "../models/wallet.model";
import { EachMessagePayload } from "kafkajs";

export const startUserRegisteredConsumer = async () => {
  await consumer.subscribe({ topic: "user.registered", fromBeginning: true });
  console.log("Starting user.registered consumer...");

  await consumer.run({
    autoCommit: true,
    eachMessage: async ({ message }: EachMessagePayload) => {
      try {
        console.log("Handling message from user.registered...");
        if (!message.value) {
          console.log("Coulld not receive from user.registered");
          return;
        }

        const event = JSON.parse(message.value.toString());
        console.log("📥 Received user.registered:", event);

        const walletExists = await Wallet.findOne({ userId: event.userId });
        if (!walletExists) {
          await Wallet.create({
            userId: event.userId,
            balanceAvailable: 0,
            balanceTotal: 0,
            currency: "USD",
          });
          console.log(`✅ Wallet created for user ${event.userId}`);
        }
      } catch (err) {
        console.error("❌ Error handling user.registered event", err);
      }
    },
  });
};
