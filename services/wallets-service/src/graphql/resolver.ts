import { getWallet as getWalletSvc, transferFunds } from "../services/wallet.service";
import { getCachedBalance, setCachedBalance } from "../services/cache.service";
import { LedgerEntry } from "../models/ledger.model";

export const resolvers = {
  Query: {
    wallet: async (_: any, { id }: { id: string }) => {
      return getWalletSvc(id);
    },
    balance: async (_: any, { walletId }: { walletId: string }) => {
      const cached = await getCachedBalance(walletId);
      if (cached) return { id: walletId, balanceAvailable: cached.balanceAvailable, balanceTotal: cached.balanceTotal };
      const w = await getWalletSvc(walletId);
      if (!w) return null;
      await setCachedBalance(walletId, w.balanceAvailable, w.balanceTotal);
      return w;
    },
    ledger: async (_: any, { walletId, limit = 50, skip = 0 }: any) => {
      return LedgerEntry.find({ walletId }).sort({ createdAt: -1 }).skip(skip).limit(limit);
    }
  },
  Mutation: {
    transfer: async (_: any, { fromWalletId, toWalletId, amount }: any) => {
      const { txId } = await transferFunds(fromWalletId, toWalletId, amount);
      return txId;
    }
  }
};
