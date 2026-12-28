# Sorted cohort overlap threshold (Redis 7+)

Sorted sets can have different scores but share member IDs. When a dashboard needs to know whether at least N participants exist in all cohorts, use `ZINTERCARD` with `LIMIT`, rather than fetching large member lists with ZINTER.

`sortedCohortsOverlap(redis, ['demo:{team}:scores', 'demo:{team}:recent'], 20)` returns the number found (capped at 20) and whether the threshold was reached. Counts below the limit are exact; a count equal to 20 means **at least** 20, not necessarily exactly 20. Missing keys produce zero overlap.

Use disposable synthetic sets only. With Cluster, keys must share a hash slot (the common `{team}` tag). The positive cap permits an early exit when enough matches are found, but does not bound worst-case server work when overlap is sparse. Membership, not relative scores, determines overlap.

Reference: https://redis.io/docs/latest/commands/zintercard/

Test: `node --test 09-redis-patterns/sorted-set-overlap-threshold/index.test.js`.
