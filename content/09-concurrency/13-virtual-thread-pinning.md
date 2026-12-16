---
id: virtual-thread-pinning
title: What is pinning, and what should you watch for when moving to virtual threads?
level: hard
java: 21 and later
---

## Short answer

A pinned virtual thread can't leave its carrier while it waits, so it blocks an operating system thread. In Java 21 to 23, waiting inside `synchronized` caused this. Java 24 fixed it. Today the main concerns are limited resources, large `ThreadLocal`s and CPU-heavy tasks.

<details>
<summary><strong>Deep dive</strong></summary>

**What still pins in Java 24 and later:** mainly waiting inside native code that calls back into Java, and waiting while a class is being initialized. Both are rare.

**How to find it:** JDK Flight Recorder has the event `jdk.VirtualThreadPinned`.

**A checklist for moving**

| Check | Why |
|---|---|
| Java version | On 21 to 23, `synchronized` in an old database driver can stop the whole application |
| Connection pools | Thousands of threads now compete for 10 or 20 connections. Watch the time they wait |
| Calls to other services | The thread pool used to limit them without you knowing. Add a `Semaphore` |
| `ThreadLocal` with large objects | One per thread was fine with 200 threads, not with 200,000 |
| Work that needs the CPU | Virtual threads aren't interrupted to give others a turn. Use a fixed pool |
| Thread dumps | Use `jcmd <pid> Thread.dump_to_file`, because the normal dump doesn't list virtual threads |

```java
import java.util.concurrent.Executors;
import java.util.concurrent.Semaphore;
import java.util.concurrent.atomic.AtomicInteger;

public class VirtualThreadPinning {
    static final Semaphore REMOTE_LIMIT = new Semaphore(10);

    static int callRemote(int id) throws InterruptedException {
        REMOTE_LIMIT.acquire();
        try { Thread.sleep(5); return id; } finally { REMOTE_LIMIT.release(); }
    }

    public static void main(String[] args) {
        AtomicInteger sum = new AtomicInteger();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 1; i <= 200; i++) {
                int id = i;
                executor.submit(() -> sum.addAndGet(callRemote(id)));
            }
        }
        System.out.println(sum.get());
    }
}
```

```output
20100
```

</details>

## Likely follow-ups

- **Why was `synchronized` a problem at all?** The JVM remembered which *carrier* held the lock. If the virtual thread had moved to another one, the lock would have been wrong. Java 24 ties the lock to the virtual thread.
- **Does a web application get faster?** A single request doesn't. The application can handle more requests at once, if waiting was the limit.

## Common trap

Repeating "never use `synchronized` with virtual threads". That advice is outdated since Java 24. Saying when and why it changed shows that you're up to date.
