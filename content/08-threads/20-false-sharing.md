---
id: false-sharing
title: Why can two threads slow each other down without sharing any data?
level: hard
java: 8 and later
---

## Short answer

Processors move memory in blocks of 64 or 128 bytes, called cache lines. If two threads keep writing to different variables in the same line, the line jumps back and forth between the cores. This is called false sharing. Spacing the variables apart fixes it.

<details>
<summary><strong>Deep dive</strong></summary>

```
one cache line (64 bytes)
┌──────────────┬──────────────┬───────────────┐
│ counter A    │ counter B    │ ...           │
└──────────────┴──────────────┴───────────────┘
   core 1 writes   core 2 writes
```

Each write makes the line invalid in the other core's cache, and the other core has to fetch it again. The code is correct, but several times slower than it should be.

**Where it happens**

- An array with one counter per thread, `long[] counts = new long[threads]`
- Two fields of the same object that are written by different threads
- Head and tail of a queue

**Solutions**

1. **Use a local variable** during the work and write the result once at the end. That's the simplest, and usually enough.
2. **`LongAdder`** for counters. It already keeps its cells apart.
3. **`@Contended`** adds empty space around a field. It's an internal JDK annotation, so your own code needs `-XX:-RestrictContended` and access to an internal package.

```java
import java.util.concurrent.atomic.AtomicLong;

public class FalseSharing {
    static long countInParallel(int threads, int perThread) throws InterruptedException {
        AtomicLong total = new AtomicLong();
        Thread[] all = new Thread[threads];
        for (int t = 0; t < threads; t++) {
            (all[t] = new Thread(() -> {
                long mine = 0;                       // only this thread touches it
                for (int i = 0; i < perThread; i++) mine++;
                total.addAndGet(mine);               // one shared write at the end
            })).start();
        }
        for (Thread t : all) t.join();
        return total.get();
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println(countInParallel(4, 1_000_000));
    }
}
```

```output
4000000
```

</details>

## Likely follow-ups

- **How do you notice it?** More threads don't make the program faster, although there are no locks. On Linux, `perf c2c` can show the affected lines.
- **Why does the order in which you go through a 2D array matter?** Going row by row uses each cache line completely. Going column by column loads a new line for nearly every element, and can be many times slower.

## Common trap

Optimizing for this without a measurement. It matters in code that writes millions of times per second, not in a normal web application.
