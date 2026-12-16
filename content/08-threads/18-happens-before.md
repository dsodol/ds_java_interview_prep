---
id: happens-before
title: What is the Java Memory Model, and what does "happens-before" mean?
level: hard
java: 5 and later
---

## Short answer

The memory model defines when one thread is guaranteed to see what another has written. If action A *happens-before* B, then B sees everything A did. Without such a relation, compilers and processors may reorder or delay writes, so other threads can see old or odd values.

<details>
<summary><strong>Deep dive</strong></summary>

**Why this is needed:** for speed, the compiler and the CPU change the order of instructions and keep values in registers. Within one thread you never notice. Between threads you can.

```
int data = 0;  boolean ready = false;

Thread A:  data = 42;  ready = true;
Thread B:  if (ready) print(data);      ← may print 0!
```

If `ready` is `volatile`, B prints 42 or nothing.

**What creates a happens-before relation**

| First | Then |
|---|---|
| An action in a thread | Each later action in the *same* thread |
| Releasing a lock | Taking the *same* lock later |
| Writing a `volatile` variable | Reading the *same* variable later |
| `thread.start()` | Everything in that thread |
| Everything in a thread | Return from its `join()` |
| Putting into a concurrent collection | Taking it out in another thread |

The relation is *transitive*: if A happens-before B and B before C, then A happens-before C. That's why the write to `data` becomes visible through `ready`.

```java
public class HappensBefore {
    static int data;
    static volatile boolean ready;

    public static void main(String[] args) throws InterruptedException {
        Thread reader = new Thread(() -> {
            while (!ready) Thread.onSpinWait();
            System.out.println(data);
        });
        reader.start();
        data = 42;
        ready = true;
        reader.join();
    }
}
```

```output
42
```

**`final` fields** have a special guarantee: if the constructor doesn't let `this` escape, every thread sees them complete, even without any synchronization.

</details>

## Likely follow-ups

- **Does "happens-before" mean earlier in time?** No. It's about what's *visible*. Something can be earlier on the clock and still not be visible.
- **Why does the broken version nearly always work on a PC?** x86 processors reorder little. The same code fails more often on ARM, and the compiler can break it anywhere.

## Common trap

Describing only caches and main memory. The model talks about guarantees, and compiler optimizations cause at least as many surprises as the hardware.
