import { Router } from "express";
import * as ctrl from "../controllers/wallet.controller";
import { authenticate } from "../middleware/auth.middleware"; // your middleware path
const router = Router();

// router.post("/", authenticate, ctrl.createWallet); // POST /wallets
router.post("/",  ctrl.createWallet); // POST /wallets
router.get("/:id", authenticate, ctrl.getWallet);
router.get("/", authenticate, ctrl.getBalance); // /wallets?walletId=...
router.post("/transfer", authenticate, ctrl.transfer);

export default router;
