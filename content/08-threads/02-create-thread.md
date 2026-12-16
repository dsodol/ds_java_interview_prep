---
id: create-thread
title: How do you run code on another thread?
level: easy
java: 21 and later
---

## Short answer

Give a `Runnable` to a `Thread` and call `start()`. In real applications, hand tasks to an `ExecutorService` instead of creating threads yourself. Since Java 21, virtual threads are a cheap choice for tasks that mostly wait.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class CreateThread {
    public static void main(String[] args) throws Exception {
        Thread classic = new Thread(() -> System.out.println("1 " + Thread.currentThread().getName()), "worker");
        classic.start();
        classic.join();

        Thread virtual = Thread.ofVirtual().start(() -> System.out.println("2 virtual: " + Thread.currentThread().isVirtual()));
        virtual.join();

        try (var executor = Executors.newFixedThreadPool(2)) {
            Future<Integer> result = executor.submit(() -> 6 * 7);
            System.out.println("3 " + result.get());
        }
    }
}
```

```output
1 worker
2 virtual: true
3 42
```

**Why an executor is better:** it reuses threads, limits how many there are, gives you results and exceptions, and can be shut down in an orderly way.

**`Runnable` or extending `Thread`?** Use `Runnable`. It keeps *what to do* apart from *how it runs*, so the same task also works in an executor. And your class can still extend something else.

</details>

## Likely follow-ups

- **What's the difference between `Runnable` and `Callable`?** `Callable` returns a result and may throw checked exceptions.
- **What does `join()` do?** It waits until the other thread has ended. You then also see everything it wrote to memory.

## Common trap

Listing only "extend `Thread` or implement `Runnable`". That was the complete answer 20 years ago. Mention executors and virtual threads.
