---
id: system-gc-finalize
title: What do System.gc() and finalize() do, and should you use them?
level: easy
java: all versions
---

## Short answer

`System.gc()` asks for a collection, and the JVM may ignore it. `finalize()` was called at some point before an object was removed. It's unreliable, slow and deprecated for removal. Use `try`-with-resources to release things instead.

<details>
<summary><strong>Deep dive</strong></summary>

**Problems with `finalize()`**

- It may run much later, or never.
- It runs on a separate thread, in no defined order.
- It can bring the object back to life by storing `this` somewhere.
- Objects that have one take at least two collections to remove.

**What to use instead**

```java
public class SystemGcFinalize {
    static class Connection implements AutoCloseable {
        Connection()                     { System.out.println("open"); }
        void send(String s)              { System.out.println("send " + s); }
        @Override public void close()    { System.out.println("close"); }
    }

    public static void main(String[] args) {
        try (Connection c = new Connection()) {
            c.send("hello");
        }
    }
}
```

```output
open
send hello
close
```

As a safety net for code that forgets to close something, the JDK has `java.lang.ref.Cleaner`. The JDK uses it itself, for example for files and direct buffers.

**`System.gc()`** usually triggers a full collection, which can pause the application. It's acceptable in tests and benchmarks. With `-XX:+DisableExplicitGC`, the JVM ignores it.

</details>

## Likely follow-ups

- **Why does the garbage collector not close files for you?** It only manages memory. You might run out of file handles long before the memory is low and a collection starts.
- **Since when is `finalize()` deprecated?** Since Java 9, and for removal since Java 18.

## Common trap

Confusing `final`, `finally` and `finalize`. Have one sentence ready for each.
