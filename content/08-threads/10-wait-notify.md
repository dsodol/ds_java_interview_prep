---
id: wait-notify
title: Why must wait() be called in a loop?
level: medium
java: all versions
---

## Short answer

When a thread wakes up, the condition may no longer be true. Another thread may have been faster, `notifyAll` may have been meant for someone else, and the JVM may wake a thread for no reason. So check again: `while (!condition) lock.wait();`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayDeque;
import java.util.Queue;

public class WaitNotify {
    static class Buffer {
        private final Queue<Integer> items = new ArrayDeque<>();
        private final int limit = 2;

        synchronized void put(int item) throws InterruptedException {
            while (items.size() == limit) wait();
            items.add(item);
            notifyAll();
        }
        synchronized int take() throws InterruptedException {
            while (items.isEmpty()) wait();
            int item = items.remove();
            notifyAll();
            return item;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Buffer buffer = new Buffer();
        Thread producer = new Thread(() -> {
            try { for (int i = 1; i <= 100; i++) buffer.put(i); } catch (InterruptedException e) { }
        });
        producer.start();
        int sum = 0;
        for (int i = 0; i < 100; i++) sum += buffer.take();
        System.out.println(sum);
    }
}
```

```output
5050
```

**`notify` or `notifyAll`?** `notify` wakes one thread, and you can't choose which. If it wakes another producer while only a consumer could go on, everything stops. `notifyAll` is safer. Use `notify` only if all waiting threads wait for the same thing and one is enough.

**In real code, don't write this yourself.** An `ArrayBlockingQueue` does the same in one line. The question is asked to see whether you understand the basics.

</details>

## Likely follow-ups

- **What is a spurious wakeup?** A return from `wait()` without any `notify`. The specification allows it because it makes implementations simpler.
- **What happens if `notify()` is called before `wait()`?** The signal is lost. That's another reason to check a condition and not only wait for the signal.

## Common trap

Using `if` in place of `while`. It works in almost every test and fails now and then in production.
