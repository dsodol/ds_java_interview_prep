---
id: exception-hierarchy
title: What is the difference between checked and unchecked exceptions?
level: easy
java: all versions
---

## Short answer

The compiler forces you to catch or declare a checked exception, such as `IOException`. Unchecked exceptions are subclasses of `RuntimeException`, such as `NullPointerException`, and usually point to a bug. `Error` is for serious JVM problems and is unchecked too.

<details>
<summary><strong>Deep dive</strong></summary>

```
Throwable
├── Error                  unchecked: OutOfMemoryError, StackOverflowError
└── Exception              checked: IOException, SQLException
    └── RuntimeException   unchecked: NullPointerException, IllegalArgumentException
```

- **Checked** fits a problem outside your control that the caller can reasonably handle, such as a missing file.
- **Unchecked** fits a broken rule in the program, such as a `null` argument or a wrong state. The fix is to change the code, not to catch it.

**What modern code does:** Spring, Hibernate and most newer libraries use only unchecked exceptions. A checked exception has to be declared by every method on the way up, and it doesn't work well with lambdas, because interfaces such as `Function` don't declare any.

When you can't handle a checked exception, wrap it and keep the cause:

```java
import java.io.IOException;
import java.io.UncheckedIOException;

public class ExceptionHierarchy {
    static void read() throws IOException { throw new IOException("disk problem"); }

    static void load() {
        try {
            read();
        } catch (IOException e) {
            throw new UncheckedIOException("Couldn't load settings", e);
        }
    }

    public static void main(String[] args) {
        try {
            load();
        } catch (UncheckedIOException e) {
            System.out.println(e.getMessage() + " <- " + e.getCause().getMessage());
        }
    }
}
```

```output
Couldn't load settings <- disk problem
```

</details>

## Likely follow-ups

- **Should you catch `Throwable` or `Error`?** Almost never. After an `OutOfMemoryError`, the program may be in an unknown state. Frameworks do it at the outermost level to log the problem.
- **Are checked exceptions enforced by the JVM?** No, only by the compiler. Kotlin and Scala run on the same JVM and don't have them.

## Common trap

"Checked exceptions happen at compile time." All exceptions happen at run time. Only the *check* that you handle them is done by the compiler.
