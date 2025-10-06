import mongoose from "mongoose";
import { Wallet } from "../models/wallet.model";
// import { User } from "@fintech/user-model"; // your auth-service exported model package or seed via API

async function seed() {
  await mongoose.connect(process.env.MONGO_URI!);
  // Create two sample users + wallets
  const wallets = await Promise.all([
    Wallet.create({ userId: "user1", currency: "USD", available: 1000, total: 1000 }),
    Wallet.create({ userId: "user2", currency: "USD", available: 200, total: 200 }),
  ]);
  console.log("Seeded wallets:", wallets.map(w => ({ id: w.id, userId: w.userId })));
  await mongoose.disconnect();
}
seed().catch(e => { console.error(e); process.exit(1); });
