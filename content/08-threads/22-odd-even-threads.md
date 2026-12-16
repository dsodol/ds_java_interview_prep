---
id: odd-even-threads
title: Let two threads print odd and even numbers in turn. How?
level: medium
java: all versions
---

## Short answer

The threads need to agree on whose turn it is. Share a counter, let each wait until it's their number, and wake the other afterwards. With `wait`/`notifyAll` the check goes in a `while` loop. Two semaphores make it shorter.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.Semaphore;

public class OddEvenThreads {
    static final int MAX = 10;
    static int next = 1;

    static void print(int remainder) {
        synchronized (OddEvenThreads.class) {
            while (next <= MAX) {
                if (next % 2 == remainder) {
                    System.out.print(next++ + " ");
                    OddEvenThreads.class.notifyAll();
                } else {
                    try { OddEvenThreads.class.wait(); } catch (InterruptedException e) { return; }
                }
            }
        }
    }

    static void relay(String text, Semaphore mine, Semaphore other) {
        try {
            for (int i = 0; i < 3; i++) { mine.acquire(); System.out.print(text); other.release(); }
        } catch (InterruptedException e) { }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread odd = new Thread(() -> print(1)), even = new Thread(() -> print(0));
        even.start(); odd.start();
        odd.join(); even.join();
        System.out.println();

        Semaphore ping = new Semaphore(1), pong = new Semaphore(0);        // ping begins
        Thread a = new Thread(() -> relay("ping ", ping, pong)), b = new Thread(() -> relay("pong ", pong, ping));
        b.start(); a.start();
        a.join(); b.join();
        System.out.println();
    }
}
```

```output
1 2 3 4 5 6 7 8 9 10 
ping pong ping pong ping pong 
```

**What the interviewer looks at**

- Is the check inside a loop, and inside `synchronized`?
- Does the program *end*? If one thread finishes and the other is still waiting, it hangs. Here, the last `notifyAll` takes care of that.
- Is the start order irrelevant? `even` starts first on purpose.

**Semaphores pass a baton.** Each thread takes its own permit and hands one to the other. For three threads, you make a circle of three semaphores.

</details>

## Likely follow-ups

- **How do you make threads T1, T2, T3 run one after the other?** `t1.start(); t1.join(); t2.start(); ...`, or a single-thread executor. Then ask why there are threads at all.
- **What's the point of this exercise?** None in practice, since it isn't parallel. It tests whether you can coordinate threads.

## Common trap

Solving it with `Thread.sleep()`. It looks right and fails as soon as the machine is busy.
