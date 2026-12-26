# Acknowledge stream group messages with XACK

After a consumer processes an event successfully, [XACK](https://redis.io/docs/latest/commands/xack/) removes that message from the group's pending entries list, not from the stream itself. Repeating an acknowledgment normally returns false because the message is no longer pending. A false result does not prove processing succeeded; use unique event IDs and make side effects idempotent. A missing group may be a configuration issue; this helper does not create groups or recover failed work. Redis 5+.

Offline command-contract test: `node --test index.test.js`.
