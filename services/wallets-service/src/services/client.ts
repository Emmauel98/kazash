import { createClient, type RedisClientType } from "redis";

let client: RedisClientType | null = null;

export async function initializeRedisClient() {
  if (!client) {
    client = createClient({
      username: "default",
      password: "XLy8JMrWt8PqG1S2LFM5xCgNz9vIFMSa", // 🔑 Paste your password here OR use process.env
      socket: {
        host: "redis-14660.c80.us-east-1-2.ec2.redns.redis-cloud.com",
        port: 14660,
        // tls: true, // ✅ Required for Redis Cloud (secure connection)
      },
    });

    client.on("error", (error) => {
      console.error("❌ Redis error:", error.message);
    });

    client.on("connect", () => {
      console.log("✅ Connected to Redis Cloud");
    });

    try {
      await client.connect();
    } catch (err) {
      console.error(
        "🚨 Failed to connect to Redis Cloud. Check your credentials or network."
      );
      throw err;
    }
  }

  return client;
}
