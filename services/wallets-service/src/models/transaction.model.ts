import { Schema, model, Document, Types } from "mongoose";

export interface ITransaction extends Document {
  fromWallet: Types.ObjectId | null;
  toWallet: Types.ObjectId | null;
  amount: number;
  type: "credit" | "debit";
  description?: string;
}

const transactionSchema = new Schema<ITransaction>({
  fromWallet: { type: Schema.Types.ObjectId, ref: "Wallet" },
  toWallet: { type: Schema.Types.ObjectId, ref: "Wallet" },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["credit", "debit"], required: true },
  description: { type: String }
}, { timestamps: true });

export const Transaction = model<ITransaction>("Transaction", transactionSchema);
