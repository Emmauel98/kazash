import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "fintech-platform",
  brokers: ["localhost:9092"], // use env var in prod
});

export const producer = kafka.producer();
export const consumer = kafka.consumer({ groupId: "fintech-group" });

export const connectKafka = async () => {
  await producer.connect();
  await consumer.connect();
  console.log("✅ Kafka connected");
};
