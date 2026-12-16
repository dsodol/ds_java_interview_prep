---
id: start-run
title: What happens if you call run() instead of start()?
level: easy
java: all versions
---

## Short answer

No new thread is created. `run()` is then an ordinary method call that runs on the current thread. Only `start()` creates a new thread, which then calls `run()`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StartRun {
    public static void main(String[] args) throws InterruptedException {
        Runnable task = () -> System.out.println(Thread.currentThread().getName());

        Thread t = new Thread(task, "worker");
        t.run();
        t.start();
        t.join();

        try {
            t.start();
        } catch (IllegalThreadStateException e) {
            System.out.println("a thread can't be started twice");
        }
    }
}
```

```output
main
worker
a thread can't be started twice
```

**What if the thread throws an exception?** It ends that thread, and the stack trace is printed. The thread that started it doesn't notice and can't catch it. To react, set an `UncaughtExceptionHandler`, or use an executor and read the result from the `Future`.

</details>

## Likely follow-ups

- **Does `start()` run the code right away?** It asks the operating system to run the thread. When that happens is up to the scheduler, so never count on a certain order.
- **Can you restart a finished thread?** No. Create a new one, or use an executor, which keeps its threads for further tasks.

## Common trap

Not noticing it in your own code. The program works with `run()`, it just isn't parallel, and no tool complains.
