# Count shared set members

[SINTERCARD](https://redis.io/docs/latest/commands/sintercard/) (Redis 7+) helps measure the overlap between synthetic groups. LIMIT 0 asks for the exact count; a positive LIMIT lets Redis stop when at least that many matching members are found. A result at the limit could represent exactly that many or more. Avoid downloading complete memberships merely to count them. In a Redis Cluster, the participating keys must share a hash slot.

Run offline command-contract tests: `node --test index.test.js`.
