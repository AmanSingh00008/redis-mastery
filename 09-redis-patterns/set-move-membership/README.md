# Atomically transfer set membership

[SMOVE](https://redis.io/docs/latest/commands/smove/) removes a member from one set and adds it to another atomically. It returns 1 when the member existed in the source (even if already in the destination), or 0 if absent. Wrong-type errors are not turned into false. This is useful for changing a lightweight item's membership between state sets, but it does not enforce a global state machine across more than two keys. In Redis Cluster use a common hash tag so both keys occupy the same slot.

Offline command-contract tests: `node --test index.test.js`.
