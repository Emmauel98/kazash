import { Kafka, Partitioners } from "kafkajs";

const kafka = new Kafka({
  clientId: "wallet-service",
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
export const userConsumer  = kafka.consumer({ groupId: "wallet-service-group"});
export const transferConsumer = kafka.consumer({ groupId: "wallet-transfer-group" });

export const connectKafka = async () => {
  await producer.connect();
  await userConsumer.connect();
  await transferConsumer.connect();
  console.log("✅ Kafka connected");
};

