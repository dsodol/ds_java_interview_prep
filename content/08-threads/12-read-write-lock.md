---
id: read-write-lock
title: When is a ReadWriteLock useful?
level: medium
java: 5 and later
---

## Short answer

When data is read often, changed rarely, and reading takes some time. Many threads can read together, while a writer gets exclusive access. For short reads, it's often slower than a simple lock, because it has more to keep track of.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class ReadWriteLockDemo {
    static class Prices {
        private final Map<String, Integer> map = new HashMap<>();
        private final ReadWriteLock lock = new ReentrantReadWriteLock();

        Integer get(String item) {
            lock.readLock().lock();
            try { return map.get(item); } finally { lock.readLock().unlock(); }
        }
        void set(String item, int price) {
            lock.writeLock().lock();
            try { map.put(item, price); } finally { lock.writeLock().unlock(); }
        }
    }

    public static void main(String[] args) {
        Prices prices = new Prices();
        prices.set("tea", 3);
        System.out.println(prices.get("tea"));

        ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
        lock.readLock().lock();
        System.out.println("upgrade possible: " + lock.writeLock().tryLock());
        lock.readLock().unlock();

        lock.writeLock().lock();
        System.out.println("downgrade possible: " + lock.readLock().tryLock());
    }
}
```

```output
3
upgrade possible: false
downgrade possible: true
```

**You can't upgrade.** A thread that has the read lock and calls `writeLock().lock()` waits forever, for itself. Release the read lock first, then check again whether the change is still needed.

**Often there's something simpler**

- A map: `ConcurrentHashMap`
- A configuration that's replaced as a whole: a `volatile` field with an immutable object. Readers need no lock at all.

</details>

## Likely follow-ups

- **What is `StampedLock`?** It adds an *optimistic* read: you read without locking and then check whether a writer was active. That's very fast with few writes, but harder to use, and it isn't reentrant.
- **Can writers starve?** If there are always readers, a writer may wait for a long time. A fair lock prevents that, at the cost of speed.

## Common trap

Choosing it just because there are more reads than writes. Without a measurement, start with the simple solution.
