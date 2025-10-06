import mongoose from "mongoose";
import { Wallet } from "../models/wallet.model";
import { LedgerEntry } from "../models/ledger.model";
import { v4 as uuid } from "uuid";
import { setCachedBalance, invalidateBalance } from "./cache.service";

/**
 * Transfer money from one wallet to another atomically:
 * - create a txId
 * - create ledger entry (debit for sender, credit for receiver)
 * - update wallet.balanceAvailable and wallet.balanceTotal using $inc
 * - all inside a session/transaction
 */
// export async function transferFunds(
//   fromWalletId: string,
//   toWalletId: string,
//   amount: number,
//   opts: { currency?: string; type?: string; meta?: any } = {}
// ) {
//   if (amount <= 0) throw new Error("amount must be > 0");
//   const session = await mongoose.startSession();
//   session.startTransaction();
//   try {
//     const txId = uuid();
//     const currency = opts.currency || "USD";

//     // debit from source: ensure sufficient available
//     const fromUpdate = await Wallet.findOneAndUpdate(
//       { _id: fromWalletId, balanceAvailable: { $gte: amount } },
//       { $inc: { balanceAvailable: -amount, balanceTotal: -amount } },
//       { session, new: true }
//     );

//     if (!fromUpdate) {
//       throw new Error("Insufficient funds");
//     }

//     // credit destination
//     const toUpdate = await Wallet.findOneAndUpdate(
//       { _id: toWalletId },
//       { $inc: { balanceAvailable: amount, balanceTotal: amount } },
//       { session, new: true }
//     );

//     if (!toUpdate) {
//       throw new Error("Destination wallet not found");
//     }

//     // create ledger entries (double entry)
//     await LedgerEntry.create(
//       [
//         {
//           walletId: fromWalletId,
//           relatedWalletId: toWalletId,
//           txId,
//           amount,
//           side: "debit",
//           currency,
//           type: opts.type || "transfer",
//           meta: opts.meta || {},
//         },
//         {
//           walletId: toWalletId,
//           relatedWalletId: fromWalletId,
//           txId,
//           amount,
//           side: "credit",
//           currency,
//           type: opts.type || "transfer",
//           meta: opts.meta || {},
//         },
//       ],
//       { session }
//     );

//     // commit
//     await session.commitTransaction();
//     session.endSession();

//     // update caches (best-effort, after commit)
//     await setCachedBalance(
//       fromWalletId,
//       fromUpdate.balanceAvailable,
//       fromUpdate.balanceTotal
//     );
//     await setCachedBalance(
//       toWalletId,
//       toUpdate.balanceAvailable,
//       toUpdate.balanceTotal
//     );

//     return { txId, from: fromUpdate, to: toUpdate };
//   } catch (err) {
//     await session.abortTransaction();
//     session.endSession();
//     throw err;
//   }
// }

/**
 * Create a wallet for userId.
 */
export async function createWallet(
  userId: string,
  currency = "USD",
  name: string
) {
  const wallet = await Wallet.create({
    userId,
    currency,
    balanceAvailable: 0,
    balanceTotal: 0,
    name,
  });
  await setCachedBalance(
    wallet._id,
    wallet.balanceAvailable,
    wallet.balanceTotal
  );
  return wallet;
}

/**
 * Get wallet by id (returns DB wallet; cache used by controller if needed).
 */
export async function getWallet(walletId: string) {
  try {
     if (!mongoose.Types.ObjectId.isValid(walletId)) {
    console.log("Invalid Id");
    return null;
  }

  const wallet = await Wallet.findById(walletId).select("-__v");
  return wallet;
  } catch (error) {
    console.log(error)
  }
};


