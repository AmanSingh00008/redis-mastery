# Atomically pop a bounded list batch

When consuming disposable event samples or temporary synthetic work, Redis 6.2+ supports `LPOP key count`. One call removes items from the head and returns them in pop order. It avoids the race between inspecting a list with LRANGE and removing that range in a separate command.

Example with a dedicated demo key:

    RPUSH demo:events a b c
    LPOP demo:events 2

The call `popListBatch(redis, 'demo:events', 2)` always supplies count, even for one item, so the reply is an array under ioredis's usual protocol (or null for a missing list). Duplicate entries are valid. The count is capped at 100, not the returned byte size.

This is destructive and not reliable job delivery: if a consumer crashes after the pop or the response is lost, the removed items may be gone. Never blindly retry an ambiguous result; use the atomic list move and processing acknowledgement examples or a job queue when tasks must recover after a failure.

Command reference: https://redis.io/docs/latest/commands/lpop/

Mocked contract tests: `node --test 09-redis-patterns/list-batch-pop/index.test.js`.
