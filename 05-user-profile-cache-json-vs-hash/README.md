# Redis profile cache: JSON vs hash

Run Redis locally, install with `npm ci`, then run `npm start` with Node 24.
The demo binds to loopback. Use `REDIS_URL` or `PORT` to override local defaults.

```sh
curl -H 'Content-Type: application/json' -d '{"name":"Demo","active":true}' http://127.0.0.1:3000/user/demo
curl http://127.0.0.1:3000/user/demo
curl -H 'Content-Type: application/json' -d '{"name":"Demo","team":"Lab"}' http://127.0.0.1:3000/user/demo/hash
curl http://127.0.0.1:3000/user/demo/hash
curl -i -X DELETE http://127.0.0.1:3000/user/demo
```

JSON preserves nested structures and replaces the whole record. Hash POSTs accept string
fields and merge them into the existing hash. The two representations use separate keys.
The demo has no expiry; use DELETE to clear both representations for one user.
Use synthetic data. `npm test` runs HTTP tests against an injected Redis stub.
