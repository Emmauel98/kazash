import { transferConsumer, producer } from "./kafka-client";
import { Wallet } from "../models/wallet.model";
// import { EachMessagePayload } from "kafkajs";

export const startTransferRequestedConsumer = async () => {
  await transferConsumer.subscribe({ topic: "transfer.requested", fromBeginning: false });
  console.log("Starting transfer.requested transferConsumer...");
  await transferConsumer.run({
    eachMessage: async ({ message }) => {
      try {
        console.log("Handling message from transfer.requested...");
        const event = JSON.parse(message.value!.toString());
        console.log(event, typeof event, 'event...')
        const { txId, senderWalletId, receiverWalletId, amount } = event;

        console.log("Processing transfer:", event);

        const senderWallet = await Wallet.findOne({ userId: senderWalletId });
        const receiverWallet = await Wallet.findOne({ userId: receiverWalletId });

        if (!senderWallet || !receiverWallet) {
          throw new Error("Wallet not found");
        }

        // Check funds
        if (senderWallet.balanceAvailable < amount) {
          // Send failure event
          await producer.send({
            topic: "transfer.failed",
            messages: [
              { value: JSON.stringify({ txId, reason: "Insufficient balance" }) },
            ],
          });
          return;
        }

        // ✅ Update balances atomically
        senderWallet.balanceAvailable -= amount;
        senderWallet.balanceTotal -= amount;
        receiverWallet.balanceAvailable += amount;
        receiverWallet.balanceTotal += amount;

        await senderWallet.save();
        await receiverWallet.save();

        // ✅ Send success event
        await producer.send({
          topic: "transfer.completed",
          messages: [
            { value: JSON.stringify({ txId, status: "success" }) },
          ],
        });

        console.log(`✅ Transfer ${txId} processed successfully.`);
      } catch (err) {
        console.error("❌ Error processing transfer", err);
      }
    },
  });
};
