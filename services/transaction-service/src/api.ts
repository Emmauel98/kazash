
// import express from "express";
// import bodyParser from "body-parser";
// import { producer } from "./kafka/client";

// export function createApi() {
//   const app = express();
//   app.use(bodyParser.json());

//   app.post("/submit-transfer", async (req, res) => {
//     const { txId, fromWalletId, toWalletId, amount, meta } = req.body;
//     if (!txId || !fromWalletId || !toWalletId || !amount) {
//       return res.status(400).json({ error: "txId, fromWalletId, toWalletId, amount required" });
//     }
//     try {
//       await producer.send({
//         topic: "transfer.requested",
//         messages: [{ key: txId, value: JSON.stringify({ txId, fromWalletId, toWalletId, amount, meta }) }]
//       });
//       return res.json({ ok: true, txId });
//     } catch (err:any) {
//       return res.status(500).json({ error: err.message || "failed to produce" });
//     }
//   });

//   // health + metrics endpoints are in index.ts
//   return app;
// }

