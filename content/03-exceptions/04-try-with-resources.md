---
id: try-with-resources
title: How does try-with-resources work, and why is it better than finally?
level: medium
java: 7 and later
---

## Short answer

Resources declared in the `try` header are closed automatically, in reverse order, even if something fails. If both the body and `close()` throw, you get the body's exception, with the other one attached as *suppressed*.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class TryWithResources {
    record Resource(String name) implements AutoCloseable {
        Resource { System.out.println("open " + name); }
        @Override public void close() {
            System.out.println("close " + name);
            throw new IllegalStateException("closing " + name + " failed");
        }
    }

    public static void main(String[] args) {
        try (var a = new Resource("A"); var b = new Resource("B")) {
            throw new RuntimeException("work failed");
        } catch (RuntimeException e) {
            System.out.println("caught: " + e.getMessage());
            for (Throwable s : e.getSuppressed()) System.out.println("suppressed: " + s.getMessage());
        }
    }
}
```

```output
open A
open B
close B
close A
caught: work failed
suppressed: closing B failed
suppressed: closing A failed
```

With a hand-written `finally`, an exception from `close()` would *replace* "work failed", and you'd lose the real cause. You'd also need nested `try` blocks to close two resources safely.

- Any class that implements `AutoCloseable` works.
- Both resources are already closed when `catch` or `finally` runs.
- Since Java 9 you can use an existing variable, `try (reader)`, if it's effectively final.
- A resource that is `null` is simply skipped.

</details>

## Likely follow-ups

- **What's the difference between `Closeable` and `AutoCloseable`?** `Closeable` is older, is meant for I/O, throws only `IOException`, and calling `close()` twice must be harmless. `AutoCloseable` is more general.
- **Do streams need closing?** Most don't. Those backed by files do, such as `Files.lines(path)`.

## Common trap

Opening one resource inside another's constructor call, as in `new BufferedReader(openFile())`. If the outer constructor fails, the inner one is never closed. Declare each one separately when that can happen.
