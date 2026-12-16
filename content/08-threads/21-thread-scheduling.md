---
id: thread-scheduling
title: How are threads scheduled, and what do priorities and daemon threads do?
level: easy
java: all versions
---

## Short answer

The operating system decides which thread runs and for how long, so never rely on an order. Priorities from 1 to 10, with 5 as the default, are only hints. Daemon threads do background work and don't keep the JVM running.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ThreadScheduling {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> {});
        System.out.println(t.getPriority() + " " + t.isDaemon() + " " + Thread.MIN_PRIORITY + "-" + Thread.MAX_PRIORITY);

        Thread background = new Thread(() -> {
            try { Thread.sleep(60_000); } catch (InterruptedException e) { }
            System.out.println("never printed");
        });
        background.setDaemon(true);                        // must be set before start()
        background.start();

        Thread child = new Thread(() -> System.out.println("child of a daemon is a daemon: "
                + new Thread(() -> {}).isDaemon()));
        child.setDaemon(true);
        child.start();
        child.join();
        System.out.println("main ends, the JVM doesn't wait for the daemon");
    }
}
```

```output
5 false 1-10
child of a daemon is a daemon: true
main ends, the JVM doesn't wait for the daemon
```

**Time slicing:** each thread gets a few milliseconds of CPU time, then it's another one's turn. Even on a single core, all seem to run at once. Switching between them, the *context switch*, costs a few microseconds and empties caches.

**A daemon is stopped abruptly.** Its `finally` blocks may not run. So don't use one for writing files.

| Method | Effect |
|---|---|
| `Thread.yield()` | "Others may go first." Only a hint |
| `Thread.onSpinWait()` | Tells the CPU that you're waiting in a short loop (*busy spinning*) |
| `thread.join()` | Waits for the thread to end |

**Busy spinning** means checking a condition in a loop without sleeping. It reacts in nanoseconds, but uses a whole core. That's only worth it for very short waits in special software.

</details>

## Likely follow-ups

- **What is a `ThreadGroup`?** An old way to manage threads together. Today, use an `ExecutorService`.
- **How do threads talk to each other?** Through shared objects with locks, `wait`/`notify`, queues, or a `CountDownLatch`.

## Common trap

Fixing a timing problem with priorities or `sleep`. It may work on your machine, and not on others.
