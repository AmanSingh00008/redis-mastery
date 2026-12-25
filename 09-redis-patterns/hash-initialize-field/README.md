# Initialize a hash field once

[HSETNX](https://redis.io/docs/latest/commands/hsetnx/) writes a hash field only if it does not already exist. Use it for safe initialization rather than a separate HGET followed by HSET; the return flag says whether the field was created. Existing values are unchanged, even when they are empty strings. This helper expects ioredis-style integer replies.

Run the offline command-contract tests: `node --test index.test.js`.
