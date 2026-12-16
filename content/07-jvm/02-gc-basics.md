---
id: gc-basics
title: When can an object be garbage collected?
level: easy
java: all versions
---

## Short answer

When no running code can reach it any more. The collector starts from *roots*, such as local variables of active threads and static fields, and follows all references. Whatever it doesn't reach can be removed.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.ref.WeakReference;

public class GcBasics {
    static class Node { Node other; byte[] data = new byte[1_000_000]; }

    static WeakReference<Node> createPair() {
        Node a = new Node(), b = new Node();
        a.other = b;
        b.other = a;                          // they refer to each other
        return new WeakReference<>(a);        // lets us look without keeping it alive
    }

    public static void main(String[] args) throws InterruptedException {
        WeakReference<Node> watcher = createPair();
        for (int i = 0; i < 50 && watcher.get() != null; i++) {
            System.gc();
            Thread.sleep(20);
        }
        System.out.println(watcher.get() == null ? "collected, despite the cycle" : "still there");
    }
}
```

```output
collected, despite the cycle
```

Java doesn't count references, so objects that only refer to each other are no problem. Nothing reaches the pair from a root, so both can go.

**The most important roots**

- Local variables and parameters of methods that are running
- Static fields of loaded classes
- Active threads
- References from native code

**You don't control the time.** "Can be collected" doesn't mean "is collected now". It may happen much later, or never if the program ends first.

</details>

## Likely follow-ups

- **Should you set variables to `null` to help?** Not for local variables, because the JVM knows when they're last used. It can make sense for a field or an array slot that stays alive for a long time.
- **What is a *minor* collection?** One that cleans only the young generation, where new objects are created.

## Common trap

"An object is collected when its reference count is zero." That's how CPython mostly works, not the JVM.
