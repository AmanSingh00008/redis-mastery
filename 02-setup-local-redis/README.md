# Local connection lab

Use Node 24 and `npm ci`. Run `npm start` with local development services.
Set `REDIS_URL` and `MONGO_URL` for your test instances when defaults do not apply.
Keep connection URLs out of shared logs and use disposable local services.

```sh
curl http://127.0.0.1:3000/redis
curl http://127.0.0.1:3000/mongo
```

An unavailable service returns 503 without exposing its connection URL.
Run `npm test` for HTTP coverage with mocked clients. The lab binds to loopback.
