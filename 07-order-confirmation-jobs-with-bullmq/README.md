# BullMQ welcome-email lab

The API puts a dummy job in Redis and responds with its ID immediately. A
separate worker processes it. The worker **simulates** delivery; it never sends
email or contacts a provider.

Use Node.js 24 and a local Redis 7 instance. From this directory:

1. Run `npm ci`.
2. Start the worker with `npm run worker`.
3. In another terminal, start the API with `npm start`.
4. Submit a dummy job and read its ID:

   ```sh
   curl -s http://127.0.0.1:3000/welcome-email \
     -H 'Content-Type: application/json' \
     -d '{"to":"demo@example.test","subject":"Hello from BullMQ"}'
   curl -s http://127.0.0.1:3000/queue/status
   ```

Watch the worker console for that job ID. Stats reflect retained jobs, not
lifetime totals. Jobs use up to three attempts with exponential backoff.
Real delivery would need a duplicate-send protection strategy before retrying.

Both processes read `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` (optional),
and `QUEUE_PREFIX` (keep it the same for API and worker). The API listens on
loopback and reads `PORT` (default 3000). Stop either with Ctrl-C.

- `npm test`: HTTP tests without Redis.
- `REDIS_PORT=6380 npm run test:redis`: integration test against a disposable
  local Redis instance on port 6380. Use an isolated instance, never production.
