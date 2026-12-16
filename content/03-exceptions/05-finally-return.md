---
id: finally-return
title: What does a method return if both try and finally have a return statement?
level: hard
java: all versions
---

## Short answer

The value from `finally`. It also silently throws away any exception from the `try` block, so never `return` from `finally`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class FinallyReturn {
    @SuppressWarnings("finally")
    static int both() {
        try { return 1; } finally { return 2; }
    }

    @SuppressWarnings("finally")
    static int lostException() {
        try { throw new IllegalStateException("important"); } finally { return 3; }
    }

    static int changedLater() {
        int x = 1;
        try { return x; } finally { x = 99; }
    }

    static StringBuilder changedObject() {
        StringBuilder sb = new StringBuilder("a");
        try { return sb; } finally { sb.append("b"); }
    }

    public static void main(String[] args) {
        System.out.println(both());
        System.out.println(lostException());
        System.out.println(changedLater());
        System.out.println(changedObject());
    }
}
```

```output
2
3
1
ab
```

- `lostException` returns 3, and nobody ever finds out about the exception.
- `changedLater` returns 1. The value was copied before `finally` ran, so changing the variable afterwards has no effect.
- `changedObject` returns `ab`. What was copied is the *reference*, and `finally` changed the object it points to.

An exception thrown inside `finally` has the same effect as a `return`: it replaces the original one.

</details>

## Likely follow-ups

- **How do you catch this in practice?** Compile with `-Xlint:finally`, or use a tool such as SonarQube or Error Prone.
- **Does `break` in `finally` do the same?** Yes. Any jump out of the block discards the exception.

## Common trap

Saying `changedLater` returns 99. It's the same copy rule as pass-by-value.
