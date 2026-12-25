# Append to existing list only

[RPUSHX](https://redis.io/docs/latest/commands/rpushx/) appends an element only when the list key exists. A missing key returns zero instead of creating a new list. Redis removes list keys when their last element is popped, so this is unsuitable if an empty-but-existing queue must be preserved. This example uses a disposable demo queue and does not connect to Redis itself.

Run the offline command-contract tests: `node --test index.test.js`.
