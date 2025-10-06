import { consumer } from "../kafka/client";
import { TransactionModel } from "../models/transaction.model";

export const startTransferStatusConsumer = async () => {
  await consumer.subscribe({ topics: ["transfer.completed", "transfer.failed"], fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const event = JSON.parse(message.value!.toString());
      const { txId } = event;

      if (topic === "transfer.completed") {
        console.log(`Transfer ${txId} completed`);
        await TransactionModel.updateOne({ txId }, { status: "success" });
      }

      if (topic === "transfer.failed") {
        console.log(`Transfer ${txId} failed: ${event.reason}`);
        await TransactionModel.updateOne({ txId }, { status: "failed", failReason: event.reason });
      }
    },
  });
};
