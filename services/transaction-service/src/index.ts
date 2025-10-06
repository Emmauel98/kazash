import "dotenv/config";
import mongoose from "mongoose";
import express from "express";
import { connectKafka, consumer, disconnectKafka } from "./kafka/client";
// import { TransactionModel } from "./models/transaction.model";
import { handleMessage } from "./processor";
import { metricsHandler } from "./metric";
// import { createApi } from "./api";
import { connectDB } from "./DB/connectToDatabase";
import transactionRoutes from "./routes/transaction.routes";
import { startTransferStatusConsumer } from "./kafka/transactionStatusConsumer";

const PORT = Number(process.env.PORT || 4100);

async function run() {
  // Mongo
  const mongoUri = process.env.MONGO_URI!;
  connectDB(mongoUri);

  // Kafka
  await connectKafka();

  // // subscribe to transfer.requested
  // await consumer.subscribe({
  //   topic: "transfer.requested",
  //   fromBeginning: false,
  // });
  // await consumer.run({
  //   eachMessage: async (payload) => {
  //     await handleMessage(payload);
  //   },
  // });

  startTransferStatusConsumer();

  // HTTP server (API + metrics)
  const app = express();
  app.use(express.json());
  app.get("/health", (_, res) => res.json({ ok: true }));
  app.get("/metrics", metricsHandler);
  app.use("/api/v1/transaction", transactionRoutes);
  // app.use(createApi());


  const server = app.listen(PORT, () =>
    console.log(`Transaction service listening on ${PORT}`)
  );

  // graceful shutdown
  const shutdown = async () => {
    console.log("Shutting down...");
    server.close();
    await disconnectKafka();
    await mongoose.disconnect();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

run().catch((err) => {
  console.error("startup error", err);
  process.exit(1);
});
