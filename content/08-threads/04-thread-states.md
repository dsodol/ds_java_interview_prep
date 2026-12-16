---
id: thread-states
title: What states can a thread be in?
level: easy
java: all versions
---

## Short answer

`NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING` and `TERMINATED`. `BLOCKED` means waiting to enter a `synchronized` block. `WAITING` means waiting for another thread to do something, for example after `wait()` or `join()`.

<details>
<summary><strong>Deep dive</strong></summary>

| State | Meaning | Caused by |
|---|---|---|
| `NEW` | Created, not started | `new Thread(...)` |
| `RUNNABLE` | Running, or ready to run | `start()` |
| `BLOCKED` | Waiting for a monitor lock | Entering `synchronized` |
| `WAITING` | Waiting without a time limit | `wait()`, `join()`, `LockSupport.park()` |
| `TIMED_WAITING` | Waiting with a time limit | `sleep(ms)`, `wait(ms)`, `join(ms)` |
| `TERMINATED` | Finished | `run()` ended |

```java
public class ThreadStates {
    public static void main(String[] args) throws InterruptedException {
        Object lock = new Object();
        Thread t = new Thread(() -> { synchronized (lock) { } });
        System.out.println(t.getState());

        synchronized (lock) {
            t.start();
            while (t.getState() != Thread.State.BLOCKED) Thread.sleep(5);
            System.out.println(t.getState());
        }
        t.join();
        System.out.println(t.getState());
    }
}
```

```output
NEW
BLOCKED
TERMINATED
```

**Reading a thread dump with this in mind**

- Many `BLOCKED` threads: they're fighting over a lock. Find out who holds it.
- Many `WAITING` in a pool: usually fine, they have nothing to do.
- `RUNNABLE` in a socket read: the thread is really waiting for the network. Java doesn't know the difference.

</details>

## Likely follow-ups

- **What's the state of a thread waiting for a `ReentrantLock`?** `WAITING`, not `BLOCKED`, because such locks use `park`.
- **Is there a `RUNNING` state?** No. Java doesn't tell "running" from "ready to run".

## Common trap

Saying that a sleeping thread is `BLOCKED`. It's `TIMED_WAITING`.
