---
id: redis-cache-problems
title: What are cache stampede, penetration and avalanche?
level: hard
java: any
---

## Short answer

Stampede: a popular entry expires, and a thousand requests hit the database at once. Penetration: requests for things that don't exist always go past the cache. Avalanche: many entries expire at the same time, or the cache fails. Each has a simple remedy.

<details>
<summary><strong>Deep dive</strong></summary>

| Problem | Remedy |
|---|---|
| **Stampede** (also *breakdown*) | Only one request loads, the others wait. Or renew popular entries before they expire |
| **Penetration** | Also store "doesn't exist", for a short time. Check the format of IDs. A Bloom filter |
| **Avalanche** | Random addition to the lifetime. Limits for the database. Several Redis servers |

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class RedisCacheProblems {
    static final ConcurrentHashMap<String, CompletableFuture<String>> loading = new ConcurrentHashMap<>();
    static final AtomicInteger databaseCalls = new AtomicInteger();

    static String load(String key) {                                  // only one thread really loads
        return loading.computeIfAbsent(key, k -> CompletableFuture.supplyAsync(() -> {
            databaseCalls.incrementAndGet();
            sleep(50);
            return "value of " + k;
        })).join();
    }
    static void sleep(int ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }

    public static void main(String[] args) throws Exception {
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 1000; i++) pool.submit(() -> load("bestseller"));
        }
        System.out.println("1000 requests, " + databaseCalls.get() + " call to the database");
    }
}
```

```output
1000 requests, 1 call to the database
```

This works within one server. With ten servers, there are at most ten calls, which is nearly always good enough. If not, use a lock in Redis with `SET lock:x 1 NX EX 5`. In real code, also remove the entry after loading.

**A random lifetime** takes one line: `ttl = 600 + random(0..120)` seconds.

**What if Redis fails completely?** Decide beforehand: can the database take the whole load? If not, protect it with a limit and a circuit breaker, and answer some requests with an error, so that the others still work.

**Hot keys:** if one key gets a large part of all requests, its server is overloaded, even in a cluster. Keep it in the memory of the application for a few seconds as well.

</details>

## Likely follow-ups

- **What is *stale-while-revalidate*?** You return the old value at once and renew it in the background.
- **Does `@Cacheable(sync = true)` help?** Yes, against the stampede within one server.

## Common trap

Setting a lifetime of exactly one hour for everything that's loaded at startup. After an hour, all of it expires together.
