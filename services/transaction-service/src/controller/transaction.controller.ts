// src/controllers/transaction.controller.ts
import { Request, Response } from "express";
import { createAndPublishTransfer, getTransaction, listTransactionsByWallet } from "../services/transactionServices";
import { v4 as uuidv4 } from "uuid";
/**
 * Helper to generate a reasonably unique transaction Id(tx_Id) if not provided.
 */
function generateTxId() {
//   return `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,9)}`;
  return `tx_${uuidv4()}`;
}

/**
 * POST /transactions
 * Body: { txId?, fromWalletId, toWalletId, amount, meta? }
 */
export async function createTransactionHandler(req: Request, res: Response) {
  const { senderWalletId, receiverWalletId, amount, meta } = req.body;

  if (!senderWalletId || !receiverWalletId || !amount) {
    return res.status(400).json({ error: "senderWalletId, receiverWalletId and amount are required" });
  }
  if (Number(amount) <= 0) {
    return res.status(400).json({ error: "amount must be > 0" });
  }

  const txId =  generateTxId();

  try {
    const doc = await createAndPublishTransfer({
      txId,
      senderWalletId,
      receiverWalletId,
      amount: Number(amount),
      meta
    });
    return res.status(201).json({ txId: doc.txId, status: doc.status });
  } catch (err: any) {
    console.error("createTransaction error:", err);
    return res.status(500).json({ error: "failed to publish transfer request", details: String(err) });
  }
}

/**
 * GET /transactions/:txId
 */
export async function getTransactionHandler(req: Request, res: Response) {
  const txId = req.params.txId;
  const doc = await getTransaction(txId);
  if (!doc) return res.status(404).json({ error: "not found" });
  return res.json(doc);
}

/**
 * GET /transactions?walletId=...&limit=&skip=
 */
export async function listTransactionsHandler(req: Request, res: Response) {
  const walletId = (req.query.walletId as string) || "";
  const limit = Number(req.query.limit || 50);
  const skip = Number(req.query.skip || 0);
  if (!walletId) return res.status(400).json({ error: "walletId query is required" });

  const list = await listTransactionsByWallet(walletId, limit, skip);
  return res.json(list);
};
