import { Schema, model, Document } from "mongoose";

export type LedgerSide = "debit" | "credit";

export interface ILedgerEntry extends Document {
  walletId: string;
  relatedWalletId?: string; // counterparty
  txId: string;             // transfer id / business id
  amount: number;           // positive
  side: LedgerSide;         // debit or credit
  currency: string;
  type: string;             // transfer, fee, topup...
  meta?: any;
  createdAt: Date;
}

const LedgerSchema = new Schema<ILedgerEntry>({
  walletId: { type: String, required: true, index: true },
  relatedWalletId: { type: String },
  txId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  side: { type: String, enum: ["debit","credit"], required: true },
  currency: { type: String, required: true },
  type: { type: String, required: true },
  meta: { type: Schema.Types.Mixed }
}, { timestamps: { createdAt: true, updatedAt: false } });

export const LedgerEntry = model<ILedgerEntry>("LedgerEntry", LedgerSchema);
