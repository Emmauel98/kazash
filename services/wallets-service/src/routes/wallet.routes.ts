import { Router } from "express";
import * as ctrl from "../controllers/wallet.controller";
import { authenticate } from "../middleware/auth.middleware"; // your middleware path
const router = Router();

// router.post("/", authenticate, ctrl.createWallet); // POST /wallets
router.post("/",  ctrl.createWallet); // POST /wallets
router.get("/:id", authenticate, ctrl.getWallet);  // route parameter: /wallet/653af7d3a98f3a4d0a67e123
router.get("/", ctrl.getBalance); // /wallets?walletId=...
// router.get("/", authenticate, ctrl.getBalance); // query parameter: /wallets?walletId=...
// router.post("/transfer", authenticate, ctrl.transfer);

export default router;

