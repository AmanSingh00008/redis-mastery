# Batch set membership

[SMISMEMBER](https://redis.io/docs/latest/commands/smismember/) (Redis 6.2+) checks many candidate members with one command. It returns 0 or 1 in input order, including duplicate inputs. The operation does not alter the set. Use small batches to bound memory and request size.

Run the offline command-contract tests: `node --test index.test.js`.
