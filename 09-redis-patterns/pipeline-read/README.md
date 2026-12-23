# pipeline read

Pipeline GET reads combine commands in fewer round trips with independent error slots; they are not transactions. The result distinguishes missing keys from errors, and bounds the number of queued commands.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
