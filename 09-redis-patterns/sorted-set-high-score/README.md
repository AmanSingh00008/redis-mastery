# Record a high score without read-modify-write races

Use Redis 6.2 or newer: `ZADD demo:score GT CH 10 player` adds a new member or updates an existing member only if the score increases. `CH` changes the result from number of added members to number of changed members; a repeated or lower score returns 0. Without `XX`, a new member can be created even with `GT`. This is one atomic sorted-set operation rather than a separate read and update.

Run `node --test 09-redis-patterns/sorted-set-high-score/index.test.js` (Node 24). Contract tests use a local stub, not a Redis service.
