---
id: thread-pool-executor
title: In what order does ThreadPoolExecutor use core threads, the queue and maximum threads?
level: medium
java: 5 and later
---

## Short answer

First it creates threads up to the core size. Then new tasks go into the queue. Only when the queue is *full* does it add threads up to the maximum. When that's reached too, tasks are rejected.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.*;

public class ThreadPoolExecutorDemo {
    public static void main(String[] args) {
        CountDownLatch release = new CountDownLatch(1);
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
                1, 2,                                  // core and maximum
                30, TimeUnit.SECONDS,                  // extra threads end after this idle time
                new ArrayBlockingQueue<>(1));          // the queue

        for (int i = 1; i <= 4; i++) {
            try {
                pool.execute(() -> { try { release.await(); } catch (InterruptedException e) { } });
                System.out.println("task " + i + ": threads=" + pool.getPoolSize() + " queued=" + pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                System.out.println("task " + i + ": rejected");
            }
        }
        release.countDown();
        pool.close();
    }
}
```

```output
task 1: threads=1 queued=0
task 2: threads=1 queued=1
task 3: threads=2 queued=1
task 4: rejected
```

Many people expect the second thread to start with task 2. It starts only with task 3, when the queue is full.

**The consequence:** with an unlimited queue, the maximum never matters. A pool with core 5, maximum 50 and a `LinkedBlockingQueue` always has 5 threads. Spring Boot's default task executor without virtual threads is set up like this: 8 core threads and an unlimited queue.

**What to do with rejected tasks**

| Policy | Effect |
|---|---|
| `AbortPolicy` (default) | Throws an exception |
| `CallerRunsPolicy` | The calling thread does it itself, which slows down the supply |
| `DiscardPolicy` | Drops the task without a word |
| `DiscardOldestPolicy` | Drops the oldest waiting one |

</details>

## Likely follow-ups

- **How do you get a pool that grows first and queues later?** Set core and maximum to the same value and let idle core threads end with `allowCoreThreadTimeOut(true)`.
- **Why give threads a name?** So you can recognize them in logs and thread dumps. Use a `ThreadFactory`.

## Common trap

"When the core threads are busy, it creates more up to the maximum." The queue comes in between.
