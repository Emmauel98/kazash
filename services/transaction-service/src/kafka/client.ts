import { Kafka, Producer, Consumer } from "kafkajs";

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "transaction-service",
  brokers: [process.env.BROKER_URLS!], // from Redpanda cloud
  ssl: true,
  sasl: {
    mechanism: "scram-sha-256", // always plain
    username: process.env.SASL_USERNAME!,
    password: process.env.SASL_PASSWORD!,
  }
});

export const producer: Producer = kafka.producer();
export const consumer: Consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP || "transaction-service-group" });

export async function connectKafka() {
  await producer.connect();
  await consumer.connect();
  console.log("Kafka connected");
}


export async function disconnectKafka() {
  try {
    await consumer.disconnect();
  } catch {}
  try {
    await producer.disconnect();
  } catch {}
}