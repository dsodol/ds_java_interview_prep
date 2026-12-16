---
id: try-catch-finally
title: Does the finally block always run?
level: easy
java: all versions
---

## Short answer

It runs whether the `try` block finishes normally, throws, or returns. It doesn't run if the JVM stops first, for example after `System.exit()`, a crash or a killed process.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class TryCatchFinally {
    static String read(boolean fail) {
        try {
            if (fail) throw new IllegalStateException("no data");
            return "data";
        } catch (IllegalStateException e) {
            return "fallback";
        } finally {
            System.out.println("cleaning up");
        }
    }

    public static void main(String[] args) {
        System.out.println(read(false));
        System.out.println(read(true));
    }
}
```

```output
cleaning up
data
cleaning up
fallback
```

The return value is worked out first, then `finally` runs, and only then does the method return.

- `catch` blocks are tried from top to bottom, so put the more specific type first. The other order doesn't compile.
- One `catch` can handle several types: `catch (IOException | SQLException e)`.
- For anything that has to be closed, use `try`-with-resources instead of `finally`.

</details>

## Likely follow-ups

- **Can you have `try` without `catch`?** Yes, with a `finally` block or with resources.
- **Does `finally` run in a daemon thread?** Not if the JVM exits first. It doesn't wait for daemon threads.

## Common trap

"`finally` always runs, no exceptions." Interviewers like to hear the `System.exit()` case.
