import dotenv from "dotenv";
import { createApp, connectDb } from "./app";
import { connectKafka } from "./kafka/kafka-client";

dotenv.config();

const PORT = Number(process.env.PORT || 3000); 
const app = createApp();

const start = async () => {
  try {
    app.listen(PORT, () => {
    connectDb();
    connectKafka();
    console.log(`Auth service listening on ${PORT}`);
  });
  } catch (err) {
    console.error("Failed to connect DB", err);
  process.exit(1);
  }
};
start();

// connectDb().then(() => {
//   app.listen(PORT, () => {
//     console.log(`Auth service listening on ${PORT}`);
//   });
// }).catch(err => {
//   console.error("Failed to connect DB", err);
//   process.exit(1);
// });
