---
id: race-condition
title: What is a race condition?
level: easy
java: all versions
---

## Short answer

A bug where the result depends on which thread happens to be faster. The classic case is `count++`. It reads, adds and writes in separate steps, so two threads can read the same value, and one update is lost.

<details>
<summary><strong>Deep dive</strong></summary>

```
Thread A reads 5
                     Thread B reads 5
Thread A writes 6
                     Thread B writes 6     ← one update is lost
```

```java
import java.util.concurrent.atomic.AtomicInteger;

public class RaceCondition {
    static int unsafe = 0;
    static int guarded = 0;
    static final AtomicInteger atomic = new AtomicInteger();
    static final Object lock = new Object();

    public static void main(String[] args) throws InterruptedException {
        Runnable work = () -> {
            for (int i = 0; i < 100_000; i++) {
                unsafe++;                          // broken
                synchronized (lock) { guarded++; } // correct
                atomic.incrementAndGet();          // correct, and simplest here
            }
        };
        Thread a = new Thread(work), b = new Thread(work);
        a.start(); b.start();
        a.join();  b.join();

        System.out.println(unsafe <= 200_000);     // usually much less
        System.out.println(guarded + " " + atomic.get());
    }
}
```

```output
true
200000 200000
```

**Two common patterns**

- *Read, change, write:* `count++`, `balance = balance - amount`.
- *Check, then act:* `if (!map.containsKey(k)) map.put(k, v)`. Between the check and the action, another thread may have changed things.

The fix is always the same: make the steps *atomic*, so that no one can get in between.

**This also happens without threads.** Two servers that update the same database row have the same problem. A lock in Java doesn't help there. You need the database for it.

</details>

## Likely follow-ups

- **What's the difference from a data race?** A *data race* is when threads access the same variable without synchronization and at least one writes. A *race condition* is wrong behavior caused by timing. You can have one without the other.
- **How do you test for it?** Run many threads many times, or use the tool jcstress. Passing tests never prove that there's no race, so careful design matters more.

## Common trap

"It worked in my tests." With low load, the bad timing may come up once in a million runs. In production, that's every day.
