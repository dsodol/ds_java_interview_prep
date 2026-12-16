---
id: thread-interrupt
title: How do you stop a thread correctly?
level: medium
java: all versions
---

## Short answer

Ask it to stop with `interrupt()`. The thread has to cooperate: check `isInterrupted()` in long loops, and end when a blocking call throws `InterruptedException`. Never swallow that exception. `Thread.stop()` doesn't work any more.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ThreadInterrupt {
    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            int jobs = 0;
            while (!Thread.currentThread().isInterrupted()) {
                try {
                    jobs++;
                    Thread.sleep(10);                      // stands for real work that waits
                } catch (InterruptedException e) {
                    System.out.println("flag after the exception: " + Thread.currentThread().isInterrupted());
                    Thread.currentThread().interrupt();    // set it again, so the loop ends
                }
            }
            System.out.println("finished cleanly: " + (jobs > 0));
        });
        worker.start();
        Thread.sleep(100);
        worker.interrupt();
        worker.join();
    }
}
```

```output
flag after the exception: false
finished cleanly: true
```

**The important detail:** when `InterruptedException` is thrown, the flag is *cleared*. If you only log the exception, the information is gone and the loop goes on.

**What to do in `catch (InterruptedException e)`**

1. Pass it on with `throws`, if you can.
2. Otherwise call `Thread.currentThread().interrupt()` and end your work.

**Why was `stop()` a bad idea?** It could end a thread in the middle of a change and release its locks, so other threads saw half-finished data. Since Java 20 it only throws an exception.

</details>

## Likely follow-ups

- **How do you cancel a task in an executor?** `future.cancel(true)` interrupts the thread that runs it. `shutdownNow()` interrupts all.
- **Does interrupting stop a blocking socket read?** Not on a platform thread. Close the socket, or set a timeout. On a virtual thread, it does work.

## Common trap

An empty `catch (InterruptedException e) {}`. The thread can't be stopped any more, and the application hangs when it should shut down.
