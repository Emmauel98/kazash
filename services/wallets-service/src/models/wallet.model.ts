import { Schema, model, Document } from "mongoose";

export interface IWallet extends Document {
  userId: string;
  currency: string;
  balanceAvailable: number; // available to spend
  balanceTotal: number;     // total including pending holds
  createdAt: Date;
  updatedAt: Date;
  name: string;
  _id: string
}

const WalletSchema = new Schema<IWallet>({
  userId: { type: String, required: true, index: true },
  currency: { type: String, required: true, default: "USD" },
  balanceAvailable: { type: Number, required: true, default: 0 },
  balanceTotal: { type: Number, required: true, default: 0 },
  name: { type: String, require: true}
}, { timestamps: true });

export const Wallet = model<IWallet>("Wallet", WalletSchema);
