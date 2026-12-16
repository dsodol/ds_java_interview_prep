---
id: thread-safe-class
title: How do you design a thread-safe class?
level: medium
java: all versions
---

## Short answer

First try to avoid shared, changing data: make objects immutable, or keep them inside one thread. If that's not possible, protect every access to the state with one lock, or hand the work to a class from `java.util.concurrent`.

<details>
<summary><strong>Deep dive</strong></summary>

**From easiest to hardest**

1. **No state.** A service with only methods and final dependencies is safe.
2. **Immutable state.** Records and `List.copyOf`. Changing means creating a new object.
3. **State that stays in one thread.** Local variables, as long as you don't pass them on.
4. **Ready-made classes.** `ConcurrentHashMap`, `AtomicLong`, `BlockingQueue`.
5. **Your own locks.** The last choice.

```java
import java.util.concurrent.atomic.AtomicReference;

public class ThreadSafeClass {
    record Stats(int count, long total) {
        Stats add(long value) { return new Stats(count + 1, total + value); }
        double average()      { return count == 0 ? 0 : (double) total / count; }
    }

    static class Recorder {
        private final AtomicReference<Stats> stats = new AtomicReference<>(new Stats(0, 0));
        void record(long value) { stats.updateAndGet(s -> s.add(value)); }
        Stats snapshot()        { return stats.get(); }
    }

    public static void main(String[] args) throws InterruptedException {
        Recorder recorder = new Recorder();
        Thread[] threads = new Thread[4];
        for (int i = 0; i < 4; i++) (threads[i] = new Thread(() -> { for (int k = 0; k < 1000; k++) recorder.record(5); })).start();
        for (Thread t : threads) t.join();
        System.out.println(recorder.snapshot() + " average " + recorder.snapshot().average());
    }
}
```

```output
Stats[count=4000, total=20000] average 5.0
```

With two separate `AtomicLong`s for the count and the total, each would be correct, but a reader could see a new count with an old total. One immutable object keeps them together.

**Write down which lock protects which field,** for example with `@GuardedBy("lock")`. The next person can't guess it.

</details>

## Likely follow-ups

- **Are Spring beans thread-safe?** Not automatically. They're normally singletons that all requests share, so don't store request data in fields.
- **What does "letting `this` escape" mean?** Giving out a reference in the constructor. Another thread may then see an unfinished object.

## Common trap

Putting `synchronized` on every method and calling it done. Callers that combine two calls still have a race, and everything gets slower.
