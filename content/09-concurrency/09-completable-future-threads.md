---
id: completable-future-threads
title: On which thread do CompletableFuture steps run?
level: hard
java: 8 and later
---

## Short answer

`supplyAsync` without an executor uses the common pool, which is small and shared by the whole JVM. Steps such as `thenApply` run on the thread that finished the previous step, or on your own if it's already done. For calls that wait, always pass your own executor.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class CompletableFutureThreads {
    static String thread() { return Thread.currentThread().getName(); }

    public static void main(String[] args) {
        try (ExecutorService io = Executors.newFixedThreadPool(2, r -> new Thread(r, "io"))) {
            System.out.println(CompletableFuture.supplyAsync(() -> thread(), io).join());

            CompletableFuture<String> done = CompletableFuture.completedFuture("x");
            System.out.println(done.thenApply(x -> thread()).join());
            System.out.println(done.thenApplyAsync(x -> thread(), io).join());
        }
    }
}
```

```output
io
main
io
```

**Three variants of each method**

- `thenApply(f)`: the thread that happens to be there
- `thenApplyAsync(f)`: the common pool
- `thenApplyAsync(f, executor)`: your executor

**Why the common pool is a problem for waiting:** it has only as many threads as there are cores, minus one. On a machine with 4 cores, three slow HTTP calls block it. Parallel streams use the same pool and stop too.

**A common surprise:** after `httpClient.sendAsync(...).thenApply(this::parse)`, the parsing may run on a thread of the HTTP client. If that takes long, or even waits, it blocks other requests.

**`ThreadLocal` values don't come along.** Security context, transaction and logging context are missing on the other thread. Spring has wrappers for executors that copy them.

</details>

## Likely follow-ups

- **What would you use as the executor today?** For waiting, `Executors.newVirtualThreadPerTaskExecutor()`. For calculations, a fixed pool as large as the number of cores.
- **What happens in a container with one CPU?** Before Java 25, `supplyAsync` created a new thread for every task there. Since Java 25, it uses the common pool in this case too. That has only a couple of threads, so a few waiting tasks can hold up all the others.

## Common trap

Saying "async steps always run on another thread". Without `Async` in the name, they may well run on yours.
