---
id: stack-overflow-oom
title: What is the difference between StackOverflowError and OutOfMemoryError?
level: hard
java: all versions
---

## Short answer

`StackOverflowError` means one thread used up its stack, nearly always through recursion that doesn't end. `OutOfMemoryError` means the JVM couldn't get memory it needed, usually on the heap. Both are `Error`s, so fix the cause instead of catching them.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StackOverflowOom {
    static int depth(int n) {
        try {
            return depth(n + 1);
        } catch (StackOverflowError e) {
            return n;
        }
    }

    static long sumRecursive(int n) { return n == 0 ? 0 : n + sumRecursive(n - 1); }

    static long sumLoop(int n) {
        long total = 0;
        for (int i = 1; i <= n; i++) total += i;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(depth(0) > 1000);
        try {
            sumRecursive(10_000_000);
        } catch (StackOverflowError e) {
            System.out.println("stack overflow");
        }
        System.out.println(sumLoop(10_000_000));
    }
}
```

```output
true
stack overflow
50000005000000
```

Each call adds a frame with its parameters and local variables. Java doesn't reuse frames for tail calls, so even a correct recursion can be too deep. Use a loop, or your own `ArrayDeque` as a stack. `-Xss` makes thread stacks larger, but that usually only delays the problem.

**The message of an `OutOfMemoryError` tells you where to look:**

| Message | Usual cause |
|---|---|
| `Java heap space` | A leak, too much data loaded at once, or a heap that is too small |
| `GC overhead limit exceeded` | The heap is almost full, and the JVM spends nearly all its time collecting |
| `Metaspace` | Too many classes loaded, often a class loader leak |
| `unable to create native thread` | Too many threads, or a limit set by the operating system |

</details>

## Likely follow-ups

- **What do you do about a heap `OutOfMemoryError` in production?** Run with `-XX:+HeapDumpOnOutOfMemoryError`, then open the dump in a tool such as Eclipse MAT and look at what holds the most memory.
- **Does the whole JVM stop?** Not by itself. Only the thread that got the error is affected, and the others may go on in a bad state. Many teams add `-XX:+ExitOnOutOfMemoryError` so the service restarts cleanly.

## Common trap

Suggesting `-Xmx` as the first answer. If there's a leak, a bigger heap only fails later.
