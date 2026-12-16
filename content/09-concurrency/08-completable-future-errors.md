---
id: completable-future-errors
title: How do you handle errors and timeouts in CompletableFuture?
level: medium
java: 9 and later
---

## Short answer

`exceptionally` provides a replacement value, and `handle` gets either the result or the error. `orTimeout` fails after a time, and `completeOnTimeout` uses a default instead. An exception skips all normal steps until one of these handles it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.TimeUnit;

public class CompletableFutureErrors {
    static CompletableFuture<String> failing() {
        return CompletableFuture.supplyAsync(() -> { throw new IllegalStateException("service down"); });
    }

    public static void main(String[] args) {
        System.out.println(failing()
                .thenApply(s -> { System.out.println("never runs"); return s; })
                .exceptionally(e -> "fallback, because " + e.getCause().getMessage())
                .join());

        System.out.println(failing().handle((value, error) -> error == null ? value : "handled").join());

        System.out.println(new CompletableFuture<String>().completeOnTimeout("default", 50, TimeUnit.MILLISECONDS).join());

        try {
            new CompletableFuture<String>().orTimeout(50, TimeUnit.MILLISECONDS).join();
        } catch (CompletionException e) {
            System.out.println(e.getCause().getClass().getSimpleName());
        }
    }
}
```

```output
fallback, because service down
handled
default
TimeoutException
```

| Method | Runs | Can change the result |
|---|---|---|
| `exceptionally` | Only after an error | Yes |
| `handle` | Always | Yes |
| `whenComplete` | Always | No, it's for logging and cleaning up |

**The exception is usually wrapped** in a `CompletionException`. Look at `getCause()`.

**A timeout doesn't stop the work.** The future fails, but the thread keeps going. So also set timeouts in the HTTP or database client.

</details>

## Likely follow-ups

- **What happens to an error that nobody handles?** Nothing visible. The future is failed, but nothing is logged. End each chain with a `join`, or with a `whenComplete` that logs.
- **Does `cancel(true)` interrupt the thread?** No. For a `CompletableFuture`, it only marks the future as cancelled.
- **How do you add retries?** With `exceptionallyCompose`, which starts a new attempt after an error. With waiting times and limits, a library such as Resilience4j is simpler.

## Common trap

Starting something with `runAsync` and forgetting it. If it fails, nobody will ever know.
