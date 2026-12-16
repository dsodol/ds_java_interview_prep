---
id: thread-safe-collections
title: What is the difference between synchronized collections and concurrent collections?
level: medium
java: 5 and later
---

## Short answer

`Collections.synchronizedMap` puts one lock around every method, so only one thread gets in at a time. Concurrent collections such as `ConcurrentHashMap` let threads work in parallel and offer atomic operations such as `computeIfAbsent`.

<details>
<summary><strong>Deep dive</strong></summary>

| | `synchronizedMap(new HashMap<>())` | `ConcurrentHashMap` |
|---|---|---|
| Reads | Wait for the lock | Don't lock |
| Writes | One at a time | In parallel, unless they hit the same bucket |
| Iterating | You must hold the lock yourself | Safe, may miss recent changes |
| `null` | Allowed | Not allowed |

**A thread-safe collection doesn't make your code thread-safe.** This is broken with both:

```java
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class ThreadSafeCollections {
    public static void main(String[] args) throws InterruptedException {
        Map<String, Integer> hits = new ConcurrentHashMap<>();
        Runnable work = () -> {
            for (int i = 0; i < 100_000; i++) {
                // hits.put("page", hits.getOrDefault("page", 0) + 1);   // loses updates
                hits.merge("page", 1, Integer::sum);                     // atomic
            }
        };
        Thread a = new Thread(work), b = new Thread(work);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(hits.get("page"));
    }
}
```

```output
200000
```

**Other useful ones**

- `CopyOnWriteArrayList`: copies the array on each write. Good for lists that are read often and rarely changed, such as listeners.
- `BlockingQueue`: hands work from producers to consumers, and waits when it's empty or full.
- `ConcurrentSkipListMap`: sorted, for several threads.

</details>

## Likely follow-ups

- **Why doesn't `ConcurrentHashMap` allow `null`?** If `get` returns `null`, you couldn't tell "missing" from "stored as `null`". Checking with `containsKey` afterwards wouldn't help, because another thread may have changed the map in between.
- **Is `size()` exact?** Only if nobody is writing. Otherwise it's an estimate.

## Common trap

"It's a `ConcurrentHashMap`, so my code is thread-safe." Each call is atomic, but two calls in a row aren't.
