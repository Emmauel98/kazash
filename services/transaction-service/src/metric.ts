// src/metrics.ts
import client from "prom-client";

client.collectDefaultMetrics();

export const processedCounter = new client.Counter({
  name: "tx_processed_total",
  help: "Total number of processed transfers"
});
export const failedCounter = new client.Counter({
  name: "tx_failed_total",
  help: "Total number of failed transfers"
});
export const processingHistogram = new client.Histogram({
  name: "tx_processing_latency_seconds",
  help: "Transfer processing latency seconds",
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5]
});
export const attemptsCounter = new client.Counter({
  name: "tx_attempts_total",
  help: "Total transfer attempts (including retries)"
});

export async function metricsHandler(req: any, res: any) {
  res.setHeader("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
}
