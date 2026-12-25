# Sample unique set values

[SRANDMEMBER](https://redis.io/docs/latest/commands/srandmember/) with a positive count returns at most that many distinct random members without removing them from the set. A missing set produces an empty array and a count greater than the cardinality returns the available members. Unlike SPOP, sampling leaves Redis unchanged.

Run the offline command-contract tests: `node --test index.test.js`.
