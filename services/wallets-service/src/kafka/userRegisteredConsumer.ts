import { userConsumer } from "./kafka-client";
import { Wallet } from "../models/wallet.model";
import { EachMessagePayload } from "kafkajs";
import { setCachedBalance } from "../services/cache.service";

export const startUserRegisteredConsumer = async () => {
  await userConsumer.subscribe({ topic: "user.registered", fromBeginning: true });
  console.log("Starting user.registered userConsumer...");

  await userConsumer.run({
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
          const wallet = await Wallet.create({
            userId: event.userId,
            balanceAvailable: 0,
            balanceTotal: 0,
            currency: "USD",
            name: event.name
          });
          await setCachedBalance(wallet._id, wallet.balanceAvailable, wallet.balanceTotal);
          console.log(`✅ Wallet created for user ${event.userId}`, wallet);
        }
      } catch (err) {
        console.error("Error handling user.registered event", err);
      }
    },
  });
};
