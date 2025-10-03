import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth";
import "./passport/oauth"; // initialize passport strategies
import passport from "passport";
import { connectDB } from "./DB/connectToDatabase";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use(passport.initialize());
  app.use("/api/v1/auth", authRoutes);
  app.get("/api/v1/health", (req, res) => res.json({ ok: true }));
  return app;
}

export async function connectDb() {
  const uri = process.env.MONGO_URI!;
 connectDB(uri);
}
