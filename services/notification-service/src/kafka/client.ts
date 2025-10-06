// src/kafka/client.ts
import { Kafka, Producer, Consumer } from "kafkajs";

const brokers = (process.env.KAFKA_BROKERS || "localhost:9092").split(",");
const clientId = process.env.KAFKA_CLIENT_ID || "notifications-service";

const kafka = new Kafka({ 
  clientId: process.env.KAFKA_CLIENT_ID || "notification-service",
  brokers: [process.env.BROKER_URLS!], // from Redpanda cloud
  ssl: true,
  sasl: {
    mechanism: "scram-sha-256", // always plain
    username: process.env.SASL_USERNAME!,
    password: process.env.SASL_PASSWORD!,
  }
 });

export const producer: Producer = kafka.producer();
export const consumer: Consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP || "notifications-service-group" });

export async function connectKafka() {
  await producer.connect();
  await consumer.connect();
  console.log("✅ Kafka connected (notifications)");
}

export async function disconnectKafka() {
  try { await consumer.disconnect(); } catch {}
  try { await producer.disconnect(); } catch {}
}

