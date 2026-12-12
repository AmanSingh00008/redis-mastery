import { Worker } from "bullmq";
import { jobName, prefix, queueName, redisOptions } from "./queue.js";
import { handleShutdown } from "./shutdown.js";

export async function simulateEmail(job) {
  if (job.name !== jobName || typeof job.data?.to !== "string" || !job.data.to ||
      typeof job.data.subject !== "string" || !job.data.subject) {
    throw new Error("Unsupported job or missing email fields");
  }
  // Intentionally no email provider: the exercise only demonstrates job delivery.
  return { simulated: true };
}

export function createEmailWorker(processor = simulateEmail) {
  return new Worker(queueName, processor, {
    prefix,
    connection: redisOptions({ worker: true }),
    limiter: { max: 100, duration: 1000 },
  });
}

if (import.meta.main) {
  const worker = createEmailWorker();
  worker.on("completed", (job) => console.log(`Simulated email job ${job.id} completed`));
  worker.on("failed", (job, error) => console.error(`Job ${job?.id ?? "unknown"} failed: ${error.message}`));
  worker.on("error", () => console.error("Email worker could not communicate with Redis"));
  handleShutdown(() => worker.close(), "worker");
}
