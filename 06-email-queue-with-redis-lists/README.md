# Redis list queue

Start Redis locally, then run `npm ci` and `npm start` with Node 24.
The API is local-only; `REDIS_URL` and `PORT` are optional.

```sh
curl -H 'Content-Type: application/json' -d '{"to":"demo@example.test"}' http://127.0.0.1:3000/send-email
curl http://127.0.0.1:3000/emails/status
curl -X POST http://127.0.0.1:3000/emails/process-one
```

`LPUSH` and `RPOP` process items in FIFO order. No email is sent.
The demo removes the item immediately, so it has no acknowledgement
or crash recovery; compare the adjacent BullMQ example for retries and job state.
Use `npm test` for the HTTP/FIFO tests with an injected Redis stub.
