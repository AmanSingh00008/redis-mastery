# Count sorted-set score buckets

ZCOUNT returns the number of members within an inclusive score interval without retrieving individual leaderboard members. Equal endpoints count members with that exact score. A missing key returns zero. This example deliberately accepts only finite, ordered scores.

Use an ioredis-style local client with synthetic demo keys. Run offline command-contract tests: `node --test index.test.js`.
