---
id: latch-barrier-semaphore
title: What are CountDownLatch, CyclicBarrier and Semaphore for?
level: medium
java: 5 and later
---

## Short answer

A `CountDownLatch` lets threads wait until a number of things have happened, once. A `CyclicBarrier` lets a group of threads wait for each other, again and again. A `Semaphore` limits how many threads can do something at the same time.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class LatchBarrierSemaphore {
    public static void main(String[] args) throws Exception {
        Semaphore permits = new Semaphore(3);
        CountDownLatch finished = new CountDownLatch(20);
        AtomicInteger active = new AtomicInteger(), highest = new AtomicInteger();

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 20; i++) {
                executor.submit(() -> {
                    permits.acquire();
                    try {
                        highest.accumulateAndGet(active.incrementAndGet(), Math::max);
                        Thread.sleep(10);
                    } finally {
                        active.decrementAndGet();
                        permits.release();
                        finished.countDown();
                    }
                    return null;
                });
            }
            finished.await();
            System.out.println("never more than 3: " + (highest.get() <= 3));
        }

        CyclicBarrier barrier = new CyclicBarrier(2, () -> System.out.println("both arrived"));
        Thread other = new Thread(() -> { try { barrier.await(); barrier.await(); } catch (Exception e) { } });
        other.start();
        barrier.await();
        barrier.await();
        other.join();
    }
}
```

```output
never more than 3: true
both arrived
both arrived
```

| | Waits for | Reusable |
|---|---|---|
| `CountDownLatch` | A counter to reach 0 | No |
| `CyclicBarrier` | A fixed number of threads | Yes |
| `Semaphore` | A free permit | Yes |
| `Phaser` | Like a barrier, with a changing number of threads | Yes |

**Typical uses:** a latch in tests, to let many threads start at once or to wait for a callback. A semaphore to protect a service that can handle only so many calls, especially with virtual threads.

</details>

## Likely follow-ups

- **Is a semaphore with one permit the same as a lock?** Almost. Any thread can release it, not only the one that acquired it, and it isn't reentrant.
- **What if a thread at a barrier fails?** The barrier is *broken*, and all the others get a `BrokenBarrierException`.
- **What are `Phaser` and `Exchanger` for?** A `Phaser` is a barrier whose number of participants may change. An `Exchanger` lets two threads swap one object each. Both are rare.

## Common trap

Calling `countDown()` outside `finally`. If the task throws, the count never reaches zero, and the other thread waits forever.
