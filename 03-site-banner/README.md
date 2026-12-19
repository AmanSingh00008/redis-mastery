# Temporary site banner

Use Node 24 and a local Redis server. Install with `npm ci` and start with
`npm start`. The app listens on loopback; `REDIS_URL` and `PORT` are optional.

```sh
curl -H 'Content-Type: application/json' \
  -d '{"message":"Scheduled maintenance","ttlSeconds":60}' \
  http://127.0.0.1:3000/banner
curl http://127.0.0.1:3000/banner
curl http://127.0.0.1:3000/banner/exists
curl -X DELETE http://127.0.0.1:3000/banner
```

Omit `ttlSeconds` for a banner that stays until replaced or removed.
Updating a temporary banner without a TTL makes the new banner persistent.
Run `npm test` for lifecycle tests using an injected Redis stub.
