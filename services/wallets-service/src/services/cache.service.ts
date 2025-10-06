// import Redis from "ioredis";
import { initializeRedisClient } from "./client";

// const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

export function balanceCacheKey(walletId: string) {
  return `wallet:balance:${walletId}`;
}

export async function getCachedBalance(walletId: string) {
  const client = await initializeRedisClient();
  // const raw = await redis.get(balanceCacheKey(walletId));
  const raw = await client.get(balanceCacheKey(walletId));
  if (!raw) return null;
  return JSON.parse(raw) as { balanceAvailable:number; balanceTotal:number; ts:number };
}

export async function setCachedBalance(walletId: string, balanceAvailable:number, balanceTotal:number) {
  const client = await initializeRedisClient();
  const payload = JSON.stringify({ balanceAvailable, balanceTotal, ts: Date.now() });
  // TTL short: 30s (adjust)
  // await redis.set(balanceCacheKey(walletId), payload, "EX", 30);
  await client.set(balanceCacheKey(walletId), payload, {
  EX: 30, 
});
}

export async function invalidateBalance(walletId: string) {
  const client = await initializeRedisClient();
  // await redis.del(balanceCacheKey(walletId));
  await client.del(balanceCacheKey(walletId));
}

// export default redis;

