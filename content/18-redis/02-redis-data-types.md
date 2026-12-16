---
id: redis-data-types
title: Which data types does Redis have?
level: easy
java: any
---

## Short answer

Strings, hashes, lists, sets and sorted sets are the main ones. There are also streams, bitmaps, HyperLogLog for estimated counting, and geo positions. Choose the type that does the work for you, and don't store everything as a JSON string.

<details>
<summary><strong>Deep dive</strong></summary>

| Type | Example | Good for |
|---|---|---|
| String | `SET`, `GET`, `INCR` | Cache, counters |
| Hash | `HSET user:5 name Ada` | Objects with fields that change separately |
| List | `LPUSH`, `BRPOP` | Simple queue, the last 10 entries |
| Set | `SADD`, `SINTER` | Tags, "which friends do we share?" |
| Sorted set | `ZADD board 900 ada`, `ZREVRANGE` | Leaderboards, time windows |
| Stream | `XADD`, `XREADGROUP` | Event log with consumer groups |
| Bitmap | `SETBIT active:2026-01-05 17 1` | Yes or no for millions of users |
| HyperLogLog | `PFADD`, `PFCOUNT` | Counting different visitors, with 12 KB and an error of about 0.8% |
| Geo | `GEOADD`, `GEOSEARCH` | "Shops within 5 km" |

**A leaderboard in three commands**

```
ZADD board 900 ada 750 bob 820 cy
ZREVRANGE board 0 2 WITHSCORES      → ada 900, cy 820, bob 750
ZREVRANK board bob                  → 2
```

With a relational database, you'd have to sort for every request.

**Naming keys:** with colons, such as `shop:user:5:cart`. Keep them short but readable.

**Bloom filters** answer "is it surely not there, or perhaps there?" with very little memory. Redis 8 has them built in. In older versions, they're a module.

</details>

## Likely follow-ups

- **JSON as a string, or a hash?** A string if you always read the whole object. A hash if single fields are changed or counted.
- **How large can a value be?** Up to 512 MB. But from about 100 KB on, it already slows down the others.

## Common trap

Reading a list of IDs as JSON, adding one and writing it back. Two clients at the same time lose an entry. `SADD` is one atomic step.
