import express from "express";
import { createEmailQueue, jobName } from "./queue.js";
import { handleShutdown } from "./shutdown.js";

export function createApp(emailQueue) {
  const app = express();
  app.use(express.json({ limit: "16kb" }));

  app.post("/welcome-email", async (req, res) => {
    const to = typeof req.body?.to === "string" ? req.body.to.trim() : "";
    const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    if (to.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) ||
        !subject || subject.length > 200) {
      return res.status(400).json({ success: false, error: "A valid to and subject are required" });
    }

    try {
      const job = await emailQueue.add(jobName, { to, subject });
      return res.status(201).json({ success: true, jobId: job.id });
    } catch {
      return res.status(503).json({ success: false, error: "Queue unavailable" });
    }
  });

  app.get("/health", (_req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  app.get("/queue/status", async (_req, res) => {
    try {
      const { waiting, active, completed, failed } = await emailQueue.getJobCounts(
        "waiting", "active", "completed", "failed",
      );
      return res.json({ waiting, active, completed, failed });
    } catch {
      return res.status(503).json({ error: "Queue unavailable" });
    }
  });

  return app;
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 3000);
  const queue = createEmailQueue();
  queue.on("error", () => console.error("Email queue could not communicate with Redis"));
  const server = createApp(queue).listen(port, "127.0.0.1", () => {
    console.log(`API listening at http://127.0.0.1:${port}`);
  });
  handleShutdown(async () => {
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    } finally {
      await queue.close();
    }
  }, "API");
}
