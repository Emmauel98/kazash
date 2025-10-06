import 'dotenv/config';
import express from "express";
import { connectKafka, disconnectKafka } from "./kafka/client";
import { startConsumer } from "./consumer";

const PORT = Number(process.env.PORT || 4300);

async function run() {
  await connectKafka();
  await startConsumer();

  const app = express();
  app.get("/health", (_, res) => res.json({ ok: true }));
  const server = app.listen(PORT, () => console.log(`Notifications service up on ${PORT}`));

  const shutdown = async () => {
    console.log("Shutting down notifications service...");
    server.close();
    await disconnectKafka();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

run().catch(err => {
  console.error("startup error (notifications)", err);
  process.exit(1);
});
