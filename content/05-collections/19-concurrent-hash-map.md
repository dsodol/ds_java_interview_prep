---
id: concurrent-hash-map
title: How does ConcurrentHashMap allow parallel access?
level: hard
java: 8 and later
---

## Short answer

Reads don't lock at all. A write to an empty bucket uses one atomic CPU instruction. A write to a used bucket locks only the first entry of that bucket. So threads block each other only if they write to the same bucket at the same moment.

<details>
<summary><strong>Deep dive</strong></summary>

**How it works since Java 8**

- **Reading:** entries have `volatile` values and links, so a reader always sees a consistent state without a lock.
- **Adding to an empty bucket:** compare-and-set (CAS). If another thread was faster, try again.
- **Changing a used bucket:** `synchronized` on its first entry.
- **Growing:** threads that write during a resize help to move buckets.
- **Counting:** the size is spread over several counters, so threads don't fight over a single one.

Before Java 8, the map was divided into 16 segments, each with its own lock. Many older articles still describe this.

```java
import java.util.concurrent.ConcurrentHashMap;

public class ConcurrentHashMapDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, String> cache = new ConcurrentHashMap<>();
        java.util.concurrent.atomic.AtomicInteger loads = new java.util.concurrent.atomic.AtomicInteger();

        Runnable reader = () -> cache.computeIfAbsent("config", key -> {
            loads.incrementAndGet();
            return "loaded";
        });
        Thread[] threads = new Thread[20];
        for (int i = 0; i < threads.length; i++) (threads[i] = new Thread(reader)).start();
        for (Thread t : threads) t.join();
        System.out.println("loaded " + loads.get() + " time");

        try {
            cache.computeIfAbsent("a", k -> cache.computeIfAbsent("a", k2 -> "x"));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```output
loaded 1 time
Recursive update
```

`computeIfAbsent` runs the function at most once per key, while other threads that need the same key wait. Keep the function short, because other keys in the same bucket are blocked too. It must never change the same map.

</details>

## Likely follow-ups

- **How can you avoid holding the lock during a slow load?** Store a `CompletableFuture` as the value. Creating it is quick, and the threads wait on the future instead of on the map.
- **How do you get a thread-safe set?** `ConcurrentHashMap.newKeySet()`.
- **Are `putAll` and `clear` atomic?** No. Another thread can see them half done.

## Common trap

Describing the 16 segments as if that were still how it works. It changed in Java 8.
