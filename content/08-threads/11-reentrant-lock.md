---
id: reentrant-lock
title: When would you use ReentrantLock instead of synchronized?
level: medium
java: 5 and later
---

## Short answer

When you need something `synchronized` can't do: give up after a timeout, be interrupted while waiting, serve threads in order, or use several conditions. Otherwise use `synchronized`. It's simpler, and you can't forget to release it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public class ReentrantLockDemo {
    static final ReentrantLock lock = new ReentrantLock();

    static String tryWork(String name) throws InterruptedException {
        if (!lock.tryLock(50, TimeUnit.MILLISECONDS)) return name + " gave up";
        try {
            return name + " did the work";
        } finally {
            lock.unlock();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println(tryWork("main"));

        lock.lock();
        Thread other = new Thread(() -> {
            try { System.out.println(tryWork("other")); } catch (InterruptedException e) { }
        });
        other.start();
        other.join();
        lock.unlock();
    }
}
```

```output
main did the work
other gave up
```

| | `synchronized` | `ReentrantLock` |
|---|---|---|
| Release | Automatic | You, in `finally` |
| Timeout | No | `tryLock(time)` |
| Interrupt while waiting | No | `lockInterruptibly()` |
| Fair order | No | `new ReentrantLock(true)`, slower |
| Conditions | One per lock | Several, with `newCondition()` |

**Put `lock()` directly before `try`.** If it's inside and fails, `finally` tries to release a lock you don't have.

**With virtual threads:** in Java 21 to 23, blocking inside `synchronized` could hold on to an operating system thread, and `ReentrantLock` was the workaround. Since Java 24 that's no longer a reason.

</details>

## Likely follow-ups

- **What's the price of a fair lock?** The thread that has waited longest goes next, even if another one is ready right now. Throughput is usually much lower.
- **What are several conditions good for?** In a buffer, producers can wait on `notFull` and consumers on `notEmpty`. You then wake exactly the right group.

## Common trap

"`ReentrantLock` is faster." That was true around Java 5. Today, the difference is rarely important.
