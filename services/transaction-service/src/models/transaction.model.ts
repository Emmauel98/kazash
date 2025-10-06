import { Schema, model, Document } from "mongoose";

export type TxStatus = "requested" | "processing" | "completed" | "failed";

export interface ITransactionDoc extends Document {
  txId: string;
  payload: any;
  status: TxStatus;
  attempts: number;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransactionDoc>({
  txId: { type: String, required: true, unique: true },
  payload: { type: Schema.Types.Mixed, required: true },
  status: { type: String, enum: ["requested","processing","completed","failed"], default: "requested" },
  attempts: { type: Number, default: 0 },
  lastError: { type: String }
}, { timestamps: true });

export const TransactionModel = model<ITransactionDoc>("Transaction", TransactionSchema);
