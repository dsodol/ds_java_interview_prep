---
id: thread-pool-size
title: How large should a thread pool be?
level: medium
java: all versions
---

## Short answer

For calculations, about as many threads as CPU cores. For tasks that wait a lot, more: cores × (1 + wait time / compute time). Then check under load. Often another limit, such as the number of database connections, matters more.

<details>
<summary><strong>Deep dive</strong></summary>

**Example:** 8 cores, and each task calculates for 10 ms and waits for 90 ms.

`8 × (1 + 90 / 10) = 80` threads keep all the cores busy.

**Little's law** gives a second view: requests being handled = requests per second × time per request. With 200 requests per second at 0.1 seconds each, 20 are in progress at any moment. So you need at least 20 threads, plus some reserve.

```java
public class ThreadPoolSize {
    static long poolSize(int cores, double waitMs, double computeMs) {
        return Math.round(cores * (1 + waitMs / computeMs));
    }
    static double inProgress(double perSecond, double seconds) { return perSecond * seconds; }

    public static void main(String[] args) {
        System.out.println(poolSize(8, 90, 10));
        System.out.println(poolSize(8, 0, 10));
        System.out.println(inProgress(200, 0.1));
    }
}
```

```output
80
8
20.0
```

**Too many threads** use memory, switch constantly, and put too much load on the systems behind them. **Too few** leave the CPU idle while requests wait in the queue.

**Use separate pools for different kinds of work.** If slow reports and quick requests share a pool, a few reports can block everything. This separation is called a *bulkhead*.

**In a container,** `Runtime.availableProcessors()` follows the CPU limit. With a limit of 1, many libraries create pools with only one thread.

</details>

## Likely follow-ups

- **Does this apply to virtual threads?** No. You don't choose a number. You limit the scarce resource, for example with a `Semaphore`.
- **What do you watch in production?** Active threads, the length of the queue, and how long tasks wait in it. A growing queue is the earliest warning.

## Common trap

Giving a fixed number such as 200. Explain how you'd calculate it and that you'd measure afterwards.
