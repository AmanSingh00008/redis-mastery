# Live notifications with Redis Pub/Sub

With a local Redis server and Node 24, run `npm ci` and start `npm run subscriber`
in one terminal. In another start `npm start`. Use synthetic data:

```sh
curl -H 'Content-Type: application/json' \
  -d '{"userId":"demo","type":"order","message":"Order is ready","priority":"normal"}' \
  http://127.0.0.1:3000/publish/notification
```

The subscriber logs the event type, priority and timestamp. The API returns Redis's
subscriber count: it can be zero, and it is not a delivery receipt. Pub/Sub
does not replay events missed while a subscriber was disconnected. Use a durable
queue or stream when later delivery matters. This demo does not send real notifications.

Set `REDIS_URL` for a different Redis server or `PORT` for the API port.
Run `npm test` for scoped HTTP and subscriber tests.
