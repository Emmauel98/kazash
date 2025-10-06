import express from "express";
import "dotenv/config";
import { connectKafka } from "./kafka/kafka-client";
import { startUserRegisteredConsumer } from "./kafka/userRegisteredConsumer";
import { connectDB } from "./DB/connectToDatabase";
// import cookieParser from "cookie-parser";
import walletRoutes from "./routes/wallet.routes";
import { startTransferRequestedConsumer } from "./kafka/transactionRequestedConsumer";

const app = express();
app.use(express.json());
// app.use(cookieParser());
app.use("/api/v1/wallet", walletRoutes);

const start = async () => {
  try {
    connectDB(process.env.MONGO_URI!);
    await connectKafka();
    await startUserRegisteredConsumer();
    await startTransferRequestedConsumer();

    app.listen(4002, () => console.log("Wallet service running on 4002"));
  } catch (err) {
    console.error(err);
  }
};

start();
