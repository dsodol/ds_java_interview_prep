---
id: executor-shutdown
title: How do you shut down an ExecutorService properly?
level: medium
java: 5 and later
---

## Short answer

`shutdown()` accepts no new tasks and lets the others finish. Wait with `awaitTermination`. If that takes too long, `shutdownNow()` interrupts the running tasks. Since Java 19, `close()` in a `try` block does the first two steps.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.concurrent.*;

public class ExecutorShutdown {
    static void stop(ExecutorService pool) {
        pool.shutdown();
        try {
            if (!pool.awaitTermination(100, TimeUnit.MILLISECONDS)) {
                List<Runnable> neverStarted = pool.shutdownNow();
                System.out.println("forced, not started: " + neverStarted.size());
                pool.awaitTermination(1, TimeUnit.SECONDS);
            }
        } catch (InterruptedException e) {
            pool.shutdownNow();
            Thread.currentThread().interrupt();
        }
        System.out.println("terminated: " + pool.isTerminated());
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(1);
        pool.submit(() -> { Thread.sleep(60_000); return null; });
        pool.submit(() -> System.out.println("second task"));
        stop(pool);
    }
}
```

```output
forced, not started: 1
terminated: true
```

**If you forget it,** the program doesn't end, because the pool's threads aren't daemons and wait for work forever.

**In a service,** the same applies when a new version is deployed. Kubernetes sends `SIGTERM` and waits 30 seconds by default. Finish open requests in that time. Spring Boot does this with its *graceful shutdown*, and also closes executors that are beans.

**`close()` waits without a time limit.** For tasks that may hang, use the longer version above.

</details>

## Likely follow-ups

- **Does `shutdownNow()` stop tasks for sure?** No. It only interrupts them. A task that ignores that keeps running.
- **What happens to tasks submitted after `shutdown()`?** They're rejected with a `RejectedExecutionException`.

## Common trap

Calling `shutdown()` and assuming that everything is finished. It returns immediately.
