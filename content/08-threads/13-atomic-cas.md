---
id: atomic-cas
title: How do atomic classes work without locks?
level: medium
java: 5 and later
---

## Short answer

They use *compare-and-set*, a single CPU instruction that says "write the new value, but only if the current one is still what I read". If another thread was faster, it fails, and the loop tries again with the new value.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.LongAdder;

public class AtomicCas {
    static int addUpTo(AtomicInteger value, int amount, int max) {
        while (true) {
            int current = value.get();
            int next = Math.min(max, current + amount);
            if (value.compareAndSet(current, next)) return next;
            // someone changed it in between: try again
        }
    }

    public static void main(String[] args) throws InterruptedException {
        AtomicInteger level = new AtomicInteger(5);
        System.out.println(addUpTo(level, 3, 10) + " " + addUpTo(level, 3, 10));
        System.out.println(level.updateAndGet(n -> n / 2));      // the same loop, built in

        LongAdder hits = new LongAdder();
        Thread[] threads = new Thread[4];
        for (int i = 0; i < 4; i++) (threads[i] = new Thread(() -> { for (int k = 0; k < 10_000; k++) hits.increment(); })).start();
        for (Thread t : threads) t.join();
        System.out.println(hits.sum());
    }
}
```

```output
8 10
5
40000
```

No thread ever waits for another one that's paused. This is called *lock-free*.

**With many threads** that change the same value, most attempts fail and are repeated. `LongAdder` spreads the count over several cells and adds them up when you ask. That's ideal for statistics that are written often and read rarely.

**The limit:** it works for *one* variable. If two have to change together, put them into an immutable record and use an `AtomicReference`, or use a lock.

</details>

## Likely follow-ups

- **What is the ABA problem?** A value changes from A to B and back to A. Compare-and-set doesn't notice. If that matters, `AtomicStampedReference` adds a version number.
- **What must you remember about `updateAndGet`?** The function may run more than once, so it must have no side effects.

## Common trap

Writing `if (n.get() < 10) n.incrementAndGet();`. Both calls are atomic, but another thread can get in between.
