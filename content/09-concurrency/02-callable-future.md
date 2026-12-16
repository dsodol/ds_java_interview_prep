---
id: callable-future
title: What is a Future?
level: easy
java: 5 and later
---

## Short answer

A placeholder for a result that isn't there yet. `get()` waits until the task is done, then returns the result or throws an `ExecutionException` with the original error as its cause. Use `get` with a timeout so you can't wait forever.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.*;

public class CallableFuture {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<String> good = pool.submit(() -> "result");
            System.out.println(good.get() + " " + good.isDone());

            Future<String> bad = pool.submit(() -> { throw new IllegalStateException("broken"); });
            try {
                bad.get();
            } catch (ExecutionException e) {
                System.out.println("cause: " + e.getCause().getMessage());
            }

            Future<String> slow = pool.submit(() -> { Thread.sleep(10_000); return "late"; });
            try {
                slow.get(50, TimeUnit.MILLISECONDS);
            } catch (TimeoutException e) {
                slow.cancel(true);
                System.out.println("timeout, cancelled: " + slow.isCancelled());
            }
        }
    }
}
```

```output
result true
cause: broken
timeout, cancelled: true
```

**A timeout doesn't stop the task.** It only ends your waiting. Call `cancel(true)`, which interrupts the thread. The task has to react to that.

**The limits of `Future`:** you can only wait or ask whether it's done. You can't say "when it's ready, do this", and you can't combine several. `CompletableFuture` adds that.

</details>

## Likely follow-ups

- **What's the difference between `invokeAll` and `invokeAny`?** `invokeAll` waits for all tasks. `invokeAny` returns the first successful result and cancels the rest.
- **How do you handle results in the order in which they finish?** With an `ExecutorCompletionService`.

## Common trap

Calling `submit(...).get()` directly in a loop. Each task then waits for the one before, and nothing runs in parallel. Submit all of them first, then collect.
