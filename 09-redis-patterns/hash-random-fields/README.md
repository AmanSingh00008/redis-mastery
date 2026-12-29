# Inspect a random hash sample with HRANDFIELD

Redis 6.2+ gives a read-only way to inspect a limited number of fields and corresponding values instead of retrieving an entire hash. Use it to inspect synthetic stock or demo cache records (not credentials or personal data).

Example in a disposable Redis instance:

    HSET demo:stock cotton 4 silk 2 denim 8
    HRANDFIELD demo:stock 2 WITHVALUES

With ioredis's usual RESP2 array reply, `sampleHashFields(redis, 'demo:stock', 2)` returns an array of field/value pairs as objects. A positive count returns distinct fields (possibly fewer when the hash is smaller); an empty array indicates a missing hash. A negative count permits duplicates and is intentionally excluded by this wrapper.

This is a sample, not a report or a deterministic page. It limits the number of fields rather than their byte sizes. Only sample small known-value hashes; repeated samples may overlap. RESP3's nested replies need a separate decoder.

Command reference: https://redis.io/docs/latest/commands/hrandfield/

Mocked contract tests: `node --test 09-redis-patterns/hash-random-fields/index.test.js`.
