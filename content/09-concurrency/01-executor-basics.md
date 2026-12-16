---
id: executor-basics
title: What is an ExecutorService, and why use one?
level: easy
java: 5 and later
---

## Short answer

It runs tasks on threads that it manages. You hand over the work, and it decides which thread does it. Threads are reused, their number is limited, and you get results and exceptions back through a `Future`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ExecutorBasics {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
            List<Callable<Integer>> tasks = List.of(() -> 1 * 1, () -> 2 * 2, () -> 3 * 3);
            int sum = 0;
            for (Future<Integer> f : pool.invokeAll(tasks)) sum += f.get();
            System.out.println(sum);
        }   // waits for running tasks, then shuts down
    }
}
```

```output
14
```

| Factory method | Threads | Watch out |
|---|---|---|
| `newFixedThreadPool(n)` | Always up to `n` | The queue has no limit |
| `newCachedThreadPool()` | As many as needed | The number of threads has no limit |
| `newSingleThreadExecutor()` | One, so tasks run in order | The queue has no limit |
| `newScheduledThreadPool(n)` | For delayed and repeated tasks | An exception stops the repetition |
| `newVirtualThreadPerTaskExecutor()` | A new virtual thread per task | Limit access to databases and other services yourself |

Both kinds of "no limit" can use up the memory under high load. For a busy server, create a `ThreadPoolExecutor` with a limited queue.

</details>

## Likely follow-ups

- **What's the difference between `execute` and `submit`?** `submit` returns a `Future`, and an exception is stored in it. If you never call `get()`, you never learn about the exception. With `execute`, the stack trace is printed.
- **Since when does it work with `try`-with-resources?** Since Java 19.

## Common trap

Creating a new pool for each request. That loses the whole benefit. Create it once and share it.
