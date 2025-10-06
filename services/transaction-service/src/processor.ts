// src/processor.ts
import axios from "axios";
import { EachMessagePayload } from "kafkajs";
import { TransactionModel } from "./models/transaction.model";
import { processedCounter, failedCounter, processingHistogram, attemptsCounter } from "./metric";
import { sleep, safeParse } from "./utils";
import { producer } from "./kafka/client";

const WALLET_SERVICE_URL = process.env.WALLET_SERVICE_URL || "http://localhost:4002";
const MAX_RETRIES = Number(process.env.TX_MAX_RETRIES || 5);
const BASE_BACKOFF_MS = Number(process.env.TX_BACKOFF_MS || 1000);

async function publish(topic: string, key: string, value: any) {
  await producer.send({
    topic,
    messages: [{ key, value: JSON.stringify(value) }]
  });
}

export async function handleMessage(payload: EachMessagePayload) {
  const start = Date.now();
  const { message } = payload;
  if (!message.value) return;
  const parsed = safeParse(message.value);
  if (!parsed) {
    console.warn("invalid message", message.value);
    return;
  }
  const txId = parsed.txId || parsed.payload?.txId || parsed.id || null;
  if (!txId) {
    console.warn("message missing txId", parsed);
    return;
  }

  // Idempotency check
  let txDoc = await TransactionModel.findOne({ txId });
  if (txDoc && txDoc.status === "completed") {
    // already done
    return;
  }

  // create or set processing
  txDoc = await TransactionModel.findOneAndUpdate(
    { txId },
    { $setOnInsert: { payload: parsed, status: "processing", attempts: 0 } },
    { upsert: true, new: true }
  );

  // If doc already failed permanently, skip
  if (txDoc?.status === "failed") {
    console.log("tx already failed", txId);
    return;
  }

  // Retry loop
  let attempt = txDoc?.attempts || 0;
  let success = false;
  let lastError: string | null = null;

  while (attempt < MAX_RETRIES && !success) {
    attempt++;
    attemptsCounter.inc();
    try {
      // call wallet service transfer endpoint
      await axios.post(`${WALLET_SERVICE_URL}/wallets/transfer`, {
        fromWalletId: parsed.fromWalletId,
        toWalletId: parsed.toWalletId,
        amount: parsed.amount,
        meta: parsed.meta || {}
      }, { timeout: 10000 });

      // success: mark completed + publish transfer.completed
      await TransactionModel.findOneAndUpdate({ txId }, { status: "completed", attempts: attempt, lastError: null });
      await publish("transfer.completed", txId, { txId, ...parsed });
      processedCounter.inc();
      const duration = (Date.now() - start) / 1000;
      processingHistogram.observe(duration);
      success = true;
      break;
    } catch (err: any) {
      lastError = err?.message || String(err);
      console.warn(`tx ${txId} attempt ${attempt} failed: ${lastError}`);
      await TransactionModel.findOneAndUpdate({ txId }, { $set: { attempts: attempt, lastError } });
      const backoff = BASE_BACKOFF_MS * Math.pow(2, attempt - 1);
      await sleep(backoff);
    }
  }

  if (!success) {
    await TransactionModel.findOneAndUpdate({ txId }, { status: "failed", lastError });
    failedCounter.inc();
    await publish("transfer.failed", txId, { txId, payload: parsed, error: lastError });
  }
}
