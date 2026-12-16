---
id: deadlock
title: What is a deadlock, and how do you prevent it?
level: medium
java: all versions
---

## Short answer

Two threads each hold a lock and wait for the one the other holds, so neither can go on. The most reliable prevention is to always take locks in the same order. You can also use `tryLock` with a timeout, or avoid holding more than one lock.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.management.ManagementFactory;
import java.util.concurrent.CountDownLatch;

public class DeadlockDemo {
    static void lockBoth(Object first, Object second, CountDownLatch bothReady) {
        synchronized (first) {
            bothReady.countDown();
            try { bothReady.await(); } catch (InterruptedException e) { return; }
            synchronized (second) { System.out.println("never printed"); }
        }
    }

    record Account(int id) {}

    static void transfer(Account from, Account to) {
        Account first = from.id() < to.id() ? from : to;     // always the lower id first
        Account second = first == from ? to : from;
        synchronized (first) { synchronized (second) { /* move the money */ } }
    }

    public static void main(String[] args) throws InterruptedException {
        Object a = new Object(), b = new Object();
        CountDownLatch bothReady = new CountDownLatch(2);
        Thread t1 = Thread.ofPlatform().daemon().start(() -> lockBoth(a, b, bothReady));
        Thread t2 = Thread.ofPlatform().daemon().start(() -> lockBoth(b, a, bothReady));

        long[] stuck = null;
        while (stuck == null) {
            Thread.sleep(20);
            stuck = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
        }
        System.out.println(stuck.length + " threads are deadlocked");

        Account x = new Account(1), y = new Account(2);
        Thread t3 = new Thread(() -> { for (int i = 0; i < 10_000; i++) transfer(x, y); });
        Thread t4 = new Thread(() -> { for (int i = 0; i < 10_000; i++) transfer(y, x); });
        t3.start(); t4.start();
        t3.join();  t4.join();
        System.out.println("ordered transfers finished");
    }
}
```

```output
2 threads are deadlocked
ordered transfers finished
```

**Four conditions must all be true:** a resource only one can use, threads that hold one while waiting for another, no way to take it from them, and a circle of waiting. Breaking one of them is enough. A fixed order breaks the circle.

**How to find one:** a thread dump from `jcmd <pid> Thread.print` says `Found one Java-level deadlock` and shows both threads and their locks.

</details>

## Likely follow-ups

- **What's a livelock?** The threads aren't blocked, but keep reacting to each other without getting anywhere, like two people who step aside in the same direction. Waiting a random time helps.
- **Can it happen in a database?** Yes, often. The database notices it and cancels one transaction. Your application should retry that one.
- **What are starvation and livelock?** With *starvation*, a thread never gets its turn, because others are always preferred. With a *livelock*, threads keep reacting to each other, but nobody gets any further. With a *deadlock*, they simply stand still.

## Common trap

Suggesting timeouts as the first solution. They hide the design problem. Start with the order of the locks.
