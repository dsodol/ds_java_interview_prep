---
id: volatile
title: What does volatile guarantee, and what doesn't it?
level: medium
java: 5 and later
---

## Short answer

A read of a `volatile` variable always sees the latest write by any thread, and the writes before it become visible too. It doesn't make compound actions atomic, so `count++` on a volatile variable is still broken.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class VolatileDemo {
    static volatile boolean running = true;

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            long rounds = 0;
            while (running) rounds++;
            System.out.println("stopped after some work: " + (rounds > 0));
        });
        worker.start();
        Thread.sleep(100);
        running = false;
        worker.join();
        System.out.println("done");
    }
}
```

```output
stopped after some work: true
done
```

Without `volatile`, this program may run forever. The JIT compiler sees that nothing in the loop changes `running`, so it's allowed to read it only once.

**When `volatile` is enough**

- A flag that one thread sets and others read
- Publishing an immutable object, such as a new configuration
- One writer and many readers

**When it isn't:** if the new value depends on the old one, or if several variables have to fit together. Then use an atomic class or a lock.

</details>

## Likely follow-ups

- **Does a `volatile` array have volatile elements?** No. Only the reference to the array is volatile. Use `AtomicIntegerArray` for the elements.
- **Is it slow?** Reading is about as cheap as a normal read on common processors. Writing costs more.
- **What does it do for `long` and `double`?** Without it, a 32-bit JVM may write them in two halves, and a reader could see a mix. With `volatile`, that can't happen.
- **What is tearing?** A thread sees half of an old and half of a new value. The language allows this for normal `long` and `double` fields, because they may be written in two parts. With `volatile`, it can't happen.

## Common trap

Explaining it only as "reads from main memory instead of the cache". Processors keep their caches consistent. The real issue is what the *compiler and CPU may reorder or keep in registers*.
