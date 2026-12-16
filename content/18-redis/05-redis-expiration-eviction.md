---
id: redis-expiration-eviction
title: How does Redis remove old data?
level: medium
java: any
---

## Short answer

Keys with a lifetime (TTL) are removed when someone asks for them after the end, and by a background job that checks samples. If the memory is full, the eviction policy decides. The default, `noeviction`, deletes nothing and answers writes with an error.

<details>
<summary><strong>Deep dive</strong></summary>

```
SET session:9 data EX 1800      expires in 30 minutes
TTL session:9                   1800   (-1: never, -2: doesn't exist)
PERSIST session:9               keep forever
```

| `maxmemory-policy` | If memory is full |
|---|---|
| `noeviction` | Writing fails. Default |
| `allkeys-lru` | Delete what hasn't been used for longest. Good for a pure cache |
| `allkeys-lfu` | Delete what's used least often |
| `volatile-lru`, `volatile-ttl` | Only keys that have a lifetime |

**Set `maxmemory`.** Without a limit, Redis grows until the operating system ends it. Leave some room, because saving to disk needs extra memory.

**The LRU is approximate.** Redis compares a few random keys and removes the oldest of them. That's nearly as good and costs much less.

**Cache and important data together?** With `allkeys-lru`, sessions or locks can be deleted too. Better use two separate instances.

**A `SET` without `EX` removes the lifetime.** A common mistake: a counter is created with a lifetime, later overwritten with a plain `SET`, and then lives forever. `INCR` keeps it.

**Deleting large values:** `DEL` on a list with a million entries blocks everyone. `UNLINK` does it in the background.

</details>

## Likely follow-ups

- **How do you learn that a key has expired?** With *keyspace notifications*. But they aren't reliable, so don't build business logic on them.
- **Can single fields of a hash expire?** Yes, since Redis 7.4, with `HEXPIRE`.

## Common trap

Keys without a lifetime in a cache. After months, the memory is full, and nobody knows what's still needed.
