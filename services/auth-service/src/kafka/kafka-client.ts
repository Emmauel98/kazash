import { Kafka, Partitioners } from "kafkajs";

const kafka = new Kafka({
  clientId: "kazash-platform",
  brokers: [process.env.BROKER_URLS!], // from Redpanda cloud
  ssl: true,
  sasl: {
    mechanism: "scram-sha-256", // always plain
    username: process.env.SASL_USERNAME!,
    password: process.env.SASL_PASSWORD!,
  },
});

export const producer = kafka.producer({
  createPartitioner: Partitioners.LegacyPartitioner,
});
export const consumer = kafka.consumer({ groupId: "auth-service-group" });

export const connectKafka = async () => {
  await producer.connect();
  await consumer.connect();
  console.log("Kafka connected");
};

