# list pagination

Lists use inclusive LRANGE bounds. A full page may have another page; a short page is terminal. Offset pagination is not a snapshot when concurrent writers change the list.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
