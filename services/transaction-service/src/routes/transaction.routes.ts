// src/routes/transaction.routes.ts
import { Router } from "express";
import {
  createTransactionHandler,
  getTransactionHandler,
  listTransactionsHandler
} from "../controller/transaction.controller";

const router = Router();

router.post("/", createTransactionHandler);          // POST /transactions
router.get("/:txId", getTransactionHandler);         // GET /transactions/:txId
router.get("/", listTransactionsHandler);            // GET /transactions?walletId=...

export default router;
