---
id: completable-future
title: How do you combine asynchronous calls with CompletableFuture?
level: medium
java: 8 and later
---

## Short answer

Start each call with `supplyAsync`. Then describe what to do with the results: `thenApply` to transform one, `thenCompose` for a call that depends on the previous one, `thenCombine` for two independent ones, and `allOf` for many.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.concurrent.CompletableFuture;

public class CompletableFutureDemo {
    static CompletableFuture<String> user(int id)        { return CompletableFuture.supplyAsync(() -> "ada"); }
    static CompletableFuture<Integer> points(String u)   { return CompletableFuture.supplyAsync(() -> u.length() * 10); }
    static CompletableFuture<String> weather()           { return CompletableFuture.supplyAsync(() -> "sunny"); }

    public static void main(String[] args) {
        CompletableFuture<Integer> points = user(1).thenCompose(u -> points(u));       // one after the other
        CompletableFuture<String> page = points.thenCombine(weather(),                 // side by side
                (p, w) -> p + " points, " + w);
        System.out.println(page.join());

        List<CompletableFuture<Integer>> all = List.of(points("a"), points("bb"), points("ccc"));
        CompletableFuture.allOf(all.toArray(new CompletableFuture[0])).join();
        System.out.println(all.stream().map(CompletableFuture::join).toList());
    }
}
```

```output
30 points, sunny
[10, 20, 30]
```

| Method | Use it for |
|---|---|
| `thenApply(f)` | Changing the result, like `map` |
| `thenCompose(f)` | A next asynchronous step, like `flatMap` |
| `thenCombine(other, f)` | Two results that don't depend on each other |
| `allOf(...)` | Waiting for all |
| `anyOf(...)` | The first one to finish, even if it failed |

**Start first, then wait.** If you write `a().join()` before you call `b()`, they run one after the other.

</details>

## Likely follow-ups

- **What's the difference between `join()` and `get()`?** `get()` throws checked exceptions, `join()` an unchecked `CompletionException`. In lambdas, `join()` is easier.
- **Do you still need this with virtual threads?** Less often. Simple blocking code on virtual threads is easier to read. `CompletableFuture` is still useful when an API returns one.
- **What's the difference between `thenApply`, `thenAccept` and `thenRun`?** `thenApply` takes the result and returns a new one, `thenAccept` only takes it, and `thenRun` gets nothing.
- **Can you complete one by hand?** Yes, with `complete(value)` or `completeExceptionally(error)`. That's how you wrap an old API with callbacks. It can be completed only once.
- **How do you test it?** Pass an executor that runs tasks directly, `Runnable::run`. Then everything happens in the test thread.

## Common trap

Using `thenApply` with a function that returns a future. You get a `CompletableFuture<CompletableFuture<T>>`.
