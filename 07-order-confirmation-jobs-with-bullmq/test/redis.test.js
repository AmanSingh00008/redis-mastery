import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { QueueEvents } from "bullmq";

if (!process.env.REDIS_PORT) {
  throw new Error("Set REDIS_PORT to an isolated local Redis instance");
}
process.env.QUEUE_PREFIX = `bullmq-test-${randomUUID()}`;

const { createEmailQueue, jobName, prefix, queueName, redisOptions } = await import("../src/queue.js");
const { createEmailWorker } = await import("../src/worker.js");
const { createApp } = await import("../src/api.js");

test("real Redis carries HTTP jobs to the worker and records failures", { timeout: 15000 }, async (t) => {
  const queue = createEmailQueue();
  const worker = createEmailWorker();
  const events = new QueueEvents(queueName, { prefix, connection: redisOptions({ worker: true }) });
  const server = createApp(queue).listen(0, "127.0.0.1");
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await Promise.all([worker.close(), events.close()]);
    try {
      await queue.obliterate(); // Only this run's randomly prefixed queue.
    } finally {
      await queue.close();
    }
  });

  await Promise.all([once(server, "listening"), queue.waitUntilReady(), worker.waitUntilReady(), events.waitUntilReady()]);
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${base}/welcome-email`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ to: "demo@example.test", subject: "Synthetic order" }),
  });
  assert.equal(response.status, 201);
  const { jobId } = await response.json();
  const queued = await queue.getJob(jobId);
  assert.deepEqual(await queued.waitUntilFinished(events, 5000), { simulated: true });

  const failed = await queue.add(jobName, { to: "demo@example.test" }, { attempts: 1 });
  await assert.rejects(failed.waitUntilFinished(events, 5000), /missing email fields/);
  const status = await (await fetch(`${base}/queue/status`)).json();
  assert.equal(status.completed, 1);
  assert.equal(status.failed, 1);
});
