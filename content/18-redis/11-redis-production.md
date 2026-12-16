---
id: redis-production
title: What should you watch out for with Redis in production?
level: medium
java: any
---

## Short answer

No slow commands such as `KEYS`, no huge values, a lifetime for each cache entry and a memory limit. Set timeouts in the client and decide what happens if Redis fails. Watch memory, hit rate, slow commands and evictions.

<details>
<summary><strong>Deep dive</strong></summary>

| Danger | Better |
|---|---|
| `KEYS user:*` | `SCAN`, which goes step by step |
| `FLUSHALL` by mistake | Forbid it with access rules (ACL) |
| `HGETALL` on a huge hash | `HSCAN`, or smaller hashes |
| `DEL` on large values | `UNLINK` |
| Open to the internet | Own network, password, TLS |

**Finding large and popular keys:** `redis-cli --bigkeys` and `--hotkeys`. Slow commands are in `SLOWLOG GET`.

**Values to watch:** used memory, `evicted_keys`, hit rate from `keyspace_hits` and `keyspace_misses`, number of connections, and delay of the copies.

**Java clients**

| Client | Character |
|---|---|
| Lettuce | Default in Spring Boot. One connection for many threads, also reactive |
| Jedis | Simple and direct. Needs a connection pool |
| Redisson | Finished locks, queues and limits as Java objects |

**In Spring:** `StringRedisTemplate` for text, `RedisTemplate` for objects, `@Cacheable` for caching. Set a JSON serializer. The default is Java serialization, which is hard to read and breaks when classes change.

```
spring.data.redis.host=redis
spring.data.redis.timeout=500ms
```

**The timeout matters.** Without a short one, a slow Redis blocks all your request threads, only because of a cache.

**Test** with a real Redis in Testcontainers.

</details>

## Likely follow-ups

- **How do you change the format of cached objects?** Put a version into the key: `v2:user:5`. The old ones expire by themselves.
- **How do you estimate the memory?** Store 1,000 typical entries, read `used_memory`, and multiply. Each key alone takes some 50 to 100 bytes extra.

## Common trap

Trying out `KEYS *` on the production server "just quickly". With ten million keys, everything stops for seconds.
