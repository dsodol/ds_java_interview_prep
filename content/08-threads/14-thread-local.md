---
id: thread-local
title: What is a ThreadLocal, and why is it dangerous with thread pools?
level: medium
java: all versions
---

## Short answer

A variable of which each thread has its own copy. Frameworks use it to pass things such as the current user or transaction without extra parameters. In a pool, threads are reused, so a value you don't remove is still there for the next task.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class ThreadLocalDemo {
    static final ThreadLocal<String> USER = ThreadLocal.withInitial(() -> "nobody");

    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
            pool.submit(() -> USER.set("ada")).get();
            System.out.println(pool.submit(() -> USER.get()).get());     // a different request!

            pool.submit(() -> {
                USER.set("bob");
                try { /* handle the request */ } finally { USER.remove(); }
            }).get();
            System.out.println(pool.submit(() -> USER.get()).get());
        }
        System.out.println(USER.get());
    }
}
```

```output
ada
nobody
nobody
```

The first line is a serious bug: the second task sees the user of the first one. It can also leak memory, because the value stays as long as the thread lives.

**Where you use it without noticing:** Spring's transactions and security context, and the logging context MDC. That's why these don't simply carry over to another thread, for example in an `@Async` method.

**The replacement:** `ScopedValue`, a regular feature since Java 25. The value is valid only within one call, can't be changed, and disappears by itself. It also works well with large numbers of virtual threads.

</details>

## Likely follow-ups

- **What is `InheritableThreadLocal`?** It copies the value when a *new* thread is created. In a pool, the threads already exist, so it doesn't help.
- **What's a good old use?** One `SimpleDateFormat` per thread, because that class isn't thread-safe. Today, use `DateTimeFormatter`, which is.

## Common trap

Using it as a hidden global variable. Passing a parameter is nearly always clearer.
