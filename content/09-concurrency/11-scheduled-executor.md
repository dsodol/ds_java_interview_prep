---
id: scheduled-executor
title: What is the difference between scheduleAtFixedRate and scheduleWithFixedDelay?
level: medium
java: 5 and later
---

## Short answer

A fixed rate measures from start to start, a fixed delay from the end of one run to the start of the next. In both cases, if the task throws an exception, it never runs again, and nothing is logged.

<details>
<summary><strong>Deep dive</strong></summary>

```
Every 10 seconds, the task takes 4:
fixed rate    |■■■■......|■■■■......|■■■■        starts at 0, 10, 20
fixed delay   |■■■■..........|■■■■..........|    starts at 0, 14, 28
```

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ScheduledExecutorDemo {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger runs = new AtomicInteger();
        try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
            ScheduledFuture<?> job = scheduler.scheduleAtFixedRate(() -> {
                if (runs.incrementAndGet() == 3) throw new IllegalStateException("oops");
            }, 0, 5, TimeUnit.MILLISECONDS);

            try {
                job.get();
            } catch (ExecutionException e) {
                System.out.println("stopped by: " + e.getCause().getMessage());
            }
            Thread.sleep(50);
            System.out.println("runs: " + runs.get());
        }
    }
}
```

```output
stopped by: oops
runs: 3
```

We only see the error because of `job.get()`. Nobody does that in a normal program, and the job just stops. **Put a `try`/`catch` around the whole task** and log there.

**If a run takes longer than the period,** runs never overlap. With a fixed rate, the next one starts right after.

**Spring's `@Scheduled`** is different: it logs exceptions and goes on. But by default there's only one thread, so a slow job delays all others.

</details>

## Likely follow-ups

- **What happens if your service runs on three servers?** The job runs three times. Use a lock in the database, for example with ShedLock, or Quartz in cluster mode.
- **How do you run something every day at 2 a.m.?** Use a cron expression in Spring or Quartz. Give the time zone and think about the change to daylight saving time.

## Common trap

Using the old `Timer` class. It has a single thread, and an exception ends all its tasks.
