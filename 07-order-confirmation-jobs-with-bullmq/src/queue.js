import { Queue } from "bullmq";

export const queueName = "email";
export const jobName = "welcome-email";
export const prefix = process.env.QUEUE_PREFIX || "bull";

export function redisOptions({ worker = false } = {}) {
  return {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT || 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: worker ? null : 1,
    connectTimeout: 5000,
  };
}

export function createEmailQueue() {
  return new Queue(queueName, {
    prefix,
    connection: { ...redisOptions(), enableOfflineQueue: false },
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
      removeOnComplete: 10,
      removeOnFail: 5,
    },
  });
}
