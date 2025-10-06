// src/services/transactionService.ts
import { producer } from "../kafka/client";
import { TransactionModel } from "../models/transaction.model";

export interface TransferPayload {
  txId: string;
  senderWalletId: string;
  receiverWalletId: string;
  amount: number;
  meta?: any;
}

/**
 * Create a transaction DB record and publish transfer.requested to Kafka.
 * - If txId already exists, returns the existing record (idempotent).
 */
export async function   createAndPublishTransfer(payload: TransferPayload) {
  const { txId } = payload;

  // If existing completed -> return it
  const existing = await TransactionModel.findOne({ txId });
  if (existing) {
    return existing;
  }

  // Create DB record with status "requested"
  const doc = await TransactionModel.create({
    txId,
    payload,
    status: "requested",
    attempts: 0
  });

  // Publish event
  try {
    await producer.send({
      topic: "transfer.requested",
      messages: [{ key: txId, value: JSON.stringify(payload) }]
    });
    return doc;
  } catch (err) {
    // If publish fails, mark failed and rethrow so controller can respond accordingly
    await TransactionModel.findOneAndUpdate({ txId }, { status: "failed", lastError: String(err) });
    throw err;
  }
}

export async function getTransaction(txId: string) {
  return TransactionModel.findOne({ txId });
}

export async function listTransactionsByWallet(walletId: string, limit = 50, skip = 0) {
  // find either from or to in payload
  return TransactionModel.find({
    $or: [
      { "payload.senderWalletId": walletId },
      { "payload.receiverWalletId": walletId }
    ]
  }).sort({ createdAt: -1 }).skip(skip).limit(limit);
}
