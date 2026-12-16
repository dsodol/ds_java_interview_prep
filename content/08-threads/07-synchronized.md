---
id: synchronized
title: What exactly does synchronized do?
level: medium
java: all versions
---

## Short answer

It makes sure that only one thread at a time runs code protected by the same lock object. It also makes changes visible: whoever gets the lock next sees everything the previous holder wrote. Both effects depend on using the *same* lock.

<details>
<summary><strong>Deep dive</strong></summary>

| Form | The lock is |
|---|---|
| `synchronized void m()` | `this` |
| `static synchronized void m()` | The `Class` object |
| `synchronized (lock) { ... }` | The object you name |

```java
public class SynchronizedDemo {
    static class Account {
        private final Object lock = new Object();
        private int balance = 100;

        boolean withdraw(int amount) {
            synchronized (lock) {
                if (balance < amount) return false;
                balance -= amount;
                return true;
            }
        }

        synchronized void outer() { inner(); }          // may enter again: same lock
        synchronized void inner() { System.out.println("reentrant"); }
    }

    public static void main(String[] args) throws InterruptedException {
        Account account = new Account();
        var successes = new java.util.concurrent.atomic.AtomicInteger();
        Thread[] threads = new Thread[20];
        for (int i = 0; i < 20; i++) {
            (threads[i] = new Thread(() -> { if (account.withdraw(10)) successes.incrementAndGet(); })).start();
        }
        for (Thread t : threads) t.join();
        System.out.println(successes.get() + " withdrawals, balance " + account.balance);
        account.outer();
    }
}
```

```output
10 withdrawals, balance 0
reentrant
```

**Good habits**

- Use a `private final` lock object. If you lock on `this`, outside code can lock on it as well and block you.
- Keep the block short. Don't make network calls inside it.
- Protect *reads* too, not only writes. Otherwise readers may see old values.

**Reentrant** means that a thread can take a lock it already has. Without that, calling one synchronized method from another would block forever.

</details>

## Likely follow-ups

- **Can two threads run two different synchronized methods of the same object at once?** No. Both need the lock on `this`. An ordinary method isn't affected.
- **What happens if an exception is thrown inside?** The lock is released.

## Common trap

Locking on a string literal or a boxed number, as in `synchronized ("lock")`. Those objects are shared, so unrelated code may use the same lock.
