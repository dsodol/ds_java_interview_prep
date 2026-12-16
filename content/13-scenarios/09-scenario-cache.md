---
id: scenario-cache
title: What can go wrong when you add a cache?
level: medium
java: any
---

## Short answer

Old data, because the cache isn't updated when the source changes. A flood of requests when a popular entry expires. Too much memory without a limit. And different values on different servers. Decide first how old the data may be.

<details>
<summary><strong>Deep dive</strong></summary>

| Problem | What helps |
|---|---|
| Old data | A short lifetime, and removing the entry after each change |
| Many requests load the same entry at once (*cache stampede*) | Let one thread load while the others wait |
| All entries expire at the same time | Add a random part to the lifetime |
| Requests for things that don't exist | Store "not found" for a short time too |
| Memory fills up | A maximum size |
| Each server has other values | Accept it with a short lifetime, or use a shared cache |

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;

public class ScenarioCache {
    static class LoadingCache<K, V> {
        private final ConcurrentHashMap<K, CompletableFuture<V>> entries = new ConcurrentHashMap<>();
        private final Function<K, V> loader;
        LoadingCache(Function<K, V> loader) { this.loader = loader; }

        V get(K key) {
            CompletableFuture<V> mine = new CompletableFuture<>();
            CompletableFuture<V> existing = entries.putIfAbsent(key, mine);
            if (existing != null) return existing.join();             // someone else is loading: wait
            try {
                mine.complete(loader.apply(key));
            } catch (RuntimeException e) {
                entries.remove(key, mine);                            // don't store failures
                mine.completeExceptionally(e);
            }
            return mine.join();
        }
        void remove(K key) { entries.remove(key); }
    }

    public static void main(String[] args) throws Exception {
        AtomicInteger loads = new AtomicInteger();
        var cache = new LoadingCache<String, String>(k -> {
            loads.incrementAndGet();
            try { Thread.sleep(50); } catch (InterruptedException e) { }
            return k.toUpperCase();
        });
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 100; i++) executor.submit(() -> cache.get("rates"));
        }
        System.out.println(cache.get("rates") + ", loaded " + loads.get() + " time for 101 requests");
    }
}
```

```output
RATES, loaded 1 time for 101 requests
```

In production, use Caffeine. It does this and much more. The example shows what happens inside.

**Update or remove the entry after a change?** Remove it. If two changes happen at the same time, the older value might be stored last and stay. And remove it *after* the commit. Otherwise another thread can load the old value again in between.

**In the same process or Redis?** In the process it's the fastest, but each server has its own copy. Redis is shared and survives restarts, but each access is a network call that can fail.

</details>

## Likely follow-ups

- **What if the cache is down?** Your service should still work, only slower. Check whether the database can take the full load.
- **How do you know that the cache helps?** By its hit rate. If it's low, you pay for the complexity and gain nothing.

## Common trap

Caching without an answer to "how old may it be?". Ask the people who use the data, not only the developers.
