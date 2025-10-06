import { Request, Response } from "express";
import { createWallet as createWalletSvc, getWallet as getWalletSvc } from "../services/wallet.service";
import { getCachedBalance, setCachedBalance } from "../services/cache.service";

/**
 * POST /wallets
 */
export async function createWallet(req: Request, res: Response) {
  const { userId, currency, name } = req.body;
  if (!userId) return res.status(400).json({ error: "userId required" });

  try {
    const wallet = await createWalletSvc(userId, currency, name);
    return res.status(201).json(wallet);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * GET /wallets/:id
 */
export async function getWallet(req: Request, res: Response) {
  const id = req.params.id;
  try {
    const cached = await getCachedBalance(id);
    const wallet = await getWalletSvc(id);
    if (!wallet) return res.status(404).json({ error: "Not found" });

    const balance = cached ? { balanceAvailable: cached.balanceAvailable, balanceTotal: cached.balanceTotal } : { balanceAvailable: wallet.balanceAvailable, balanceTotal: wallet.balanceTotal };
    return res.json({ wallet: { id: wallet.id, userId: wallet.userId, currency: wallet.currency, ...balance } });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * GET /wallets?walletId=...
 */
export async function getBalance(req: Request, res: Response) {
  const walletId = req.query.walletId as string;
  if (!walletId) return res.status(400).json({ error: "walletId query required" });
  try {
    const cached = await getCachedBalance(walletId);
    if (cached) return res.json({ balanceAvailable: cached.balanceAvailable, balanceTotal: cached.balanceTotal, source: "cache" });

    const wallet = await getWalletSvc(walletId);
    if (!wallet) return res.status(404).json({ error: "Not found" });

    await setCachedBalance(wallet.id, wallet.balanceAvailable, wallet.balanceTotal);
    return res.json({ balanceAvailable: wallet.balanceAvailable, balanceTotal: wallet.balanceTotal, source: "db" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * POST /wallets/transfer
 */
// export async function transfer(req: Request, res: Response) {
//   const { fromWalletId, toWalletId, amount } = req.body;
//   try {
//     const result = await transferFunds(fromWalletId, toWalletId, Number(amount), { type: "transfer" });
//     return res.json(result);
//   } catch (err:any) {
//     // business errors -> 400, others -> 500
//     const message = err?.message || "error";
//     const status = message?.includes("Insufficient") || message?.includes("not found") ? 400 : 500;
//     return res.status(status).json({ error: message });
//   }
// }
