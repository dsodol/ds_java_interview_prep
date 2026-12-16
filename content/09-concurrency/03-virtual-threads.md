---
id: virtual-threads
title: What are virtual threads, and when do you use them?
level: medium
java: 21 and later
---

## Short answer

Very light threads that the JVM manages. While one waits for a network or database, it gives up its operating system thread, so you can have hundreds of thousands. Use them for tasks that mostly wait. They don't make calculations faster.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.Duration;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class VirtualThreads {
    public static void main(String[] args) {
        AtomicInteger done = new AtomicInteger();
        long start = System.nanoTime();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                executor.submit(() -> {
                    Thread.sleep(Duration.ofMillis(200));        // stands for a slow call
                    return done.incrementAndGet();
                });
            }
        }
        long seconds = Duration.ofNanos(System.nanoTime() - start).toSeconds();
        System.out.println(done.get() + " tasks, fast: " + (seconds < 10));
    }
}
```

```output
10000 tasks, fast: true
```

With a pool of 200 platform threads, the same work would take at least 10 seconds.

| | Platform thread | Virtual thread |
|---|---|---|
| Managed by | The operating system | The JVM |
| Stack | About 1 MB reserved | Starts at a few hundred bytes, on the heap |
| Sensible number | Hundreds to a few thousand | Hundreds of thousands |
| Pool them? | Yes | No, create one per task |

**How it works:** a virtual thread runs on a *carrier*, a platform thread. When it blocks, its stack is moved to the heap, and the carrier takes another one. There are as many carriers as CPU cores.

**The benefit:** simple code that waits, line by line, with normal stack traces, and nearly the same scalability as asynchronous code. In Spring Boot you turn them on with `spring.threads.virtual.enabled=true`.

</details>

## Likely follow-ups

- **If threads are no longer the limit, what is?** Usually the database connections. 10,000 threads still share 20 connections. Use a `Semaphore` to limit access to other services.
- **Are they daemon threads?** Yes, always.

## Common trap

Putting virtual threads in a fixed pool to "limit" them. Create one per task, and limit the scarce resource itself.
