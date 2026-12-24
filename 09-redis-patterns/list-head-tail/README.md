# Bounded list edge inspection

Inspect the head and tail of a local demo list without reading its entire contents. Results may overlap for a short list; independent reads are not an atomic snapshot.

Use a local Redis instance with synthetic demo keys only. The helper accepts an ioredis-style client. Run offline command-contract tests with `node --test index.test.js`.
