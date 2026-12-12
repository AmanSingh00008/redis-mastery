import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { createApp } from "../src/api.js";

async function listen(t, queue) {
  const server = createApp(queue).listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  return `http://127.0.0.1:${server.address().port}`;
}

function submit(base, data) {
  return fetch(`${base}/welcome-email`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
}

test("invalid requests are rejected before enqueueing", async (t) => {
  const base = await listen(t, { add: () => assert.fail("Queue should not be called") });
  const response = await submit(base, { to: "not-an-address", subject: "demo" });
  assert.equal(response.status, 400);
});

test("enqueue returns the job ID; status uses counts instead of fetching jobs", async (t) => {
  const counts = { waiting: 1, active: 0, completed: 2, failed: 0 };
  const base = await listen(t, {
    add: async (name, data) => {
      assert.equal(name, "welcome-email");
      assert.deepEqual(data, { to: "demo@example.test", subject: "Example" });
      return { id: "123" };
    },
    getJobCounts: async () => counts,
  });
  const response = await submit(base, { to: " demo@example.test ", subject: "Example" });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).jobId, "123");
  assert.deepEqual(await (await fetch(`${base}/queue/status`)).json(), counts);
});

test("queue errors return an actionable response without internal details", async (t) => {
  const base = await listen(t, { add: async () => { throw new Error("internal"); } });
  const response = await submit(base, { to: "demo@example.test", subject: "Example" });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { success: false, error: "Queue unavailable" });
});
