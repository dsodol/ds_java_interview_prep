---
id: sleep-wait
title: What is the difference between sleep() and wait()?
level: easy
java: all versions
---

## Short answer

`Thread.sleep()` pauses the current thread for a time and keeps all its locks. `wait()` releases the lock of the object it's called on and waits until another thread calls `notify()`. `wait()` can only be called inside `synchronized` on that object.

<details>
<summary><strong>Deep dive</strong></summary>

| | `Thread.sleep(ms)` | `object.wait()` |
|---|---|---|
| Defined in | `Thread`, static | `Object` |
| Locks | Keeps them | Releases the lock of this object |
| Ends when | The time is up, or it's interrupted | `notify`, `notifyAll`, a timeout, or it's interrupted |
| Needs `synchronized` | No | Yes |
| Used for | Waiting for a while | Waiting for a condition |

```java
public class SleepWait {
    static boolean ready = false;

    public static void main(String[] args) throws InterruptedException {
        Object lock = new Object();
        Thread waiter = new Thread(() -> {
            synchronized (lock) {
                while (!ready) {
                    try { lock.wait(); } catch (InterruptedException e) { return; }
                }
                System.out.println("2 waiter continues");
            }
        });
        waiter.start();
        while (waiter.getState() != Thread.State.WAITING) Thread.sleep(5);

        synchronized (lock) {                  // possible, because wait() gave up the lock
            System.out.println("1 main has the lock");
            ready = true;
            lock.notifyAll();
        }
        waiter.join();

        try {
            lock.wait();
        } catch (IllegalMonitorStateException e) {
            System.out.println("3 wait() without synchronized fails");
        }
    }
}
```

```output
1 main has the lock
2 waiter continues
3 wait() without synchronized fails
```

</details>

## Likely follow-ups

- **Why is `wait()` in `Object` and not in `Thread`?** Because you wait on a lock, and in Java every object can be one.
- **What does `Thread.yield()` do?** It tells the scheduler that others may run. It's only a hint, and you rarely need it.

## Common trap

Calling `sleep()` while holding a lock. Everyone who needs that lock sleeps with you.
