---
id: string-builder
title: When would you use StringBuilder instead of +?
level: easy
java: all versions
---

## Short answer

Use `StringBuilder` when you build a string in a loop. For a single expression such as `"Hi " + name + "!"`, `+` is clearer and just as good. `StringBuffer` is the older, synchronized version, and you rarely need it.

<details>
<summary><strong>Deep dive</strong></summary>

Strings are immutable, so `result += item` copies everything built so far into a new string. In a loop over `n` items, the total copying grows with `n²`. `StringBuilder` appends to one buffer that grows when needed, so the total grows with `n`.

```java
import java.util.List;

public class StringBuilderDemo {
    public static void main(String[] args) {
        List<String> items = List.of("a", "b", "c");

        StringBuilder sb = new StringBuilder();
        for (String item : items) {
            if (!sb.isEmpty()) sb.append(", ");
            sb.append(item);
        }
        System.out.println(sb);

        System.out.println(String.join(", ", items));
    }
}
```

```output
a, b, c
a, b, c
```

When you only need a separator, `String.join` or `Collectors.joining` is shorter than either.

**What `+` compiles to:** before Java 9, `javac` turned a `+` expression into `StringBuilder` calls. Since Java 9 it emits an `invokedynamic` instruction, and the JVM chooses the strategy at run time. Neither version fixes a loop, because each pass is still a separate expression that creates a new string.

| | Mutable | Synchronized |
|---|---|---|
| `String` | No | Not needed |
| `StringBuilder` | Yes | No |
| `StringBuffer` | Yes | Yes |

</details>

## Likely follow-ups

- **Why is `StringBuffer` rarely useful?** A builder is nearly always a local variable used by one thread. Even when one is shared, synchronizing each `append` doesn't make a sequence of calls atomic.
- **Does setting the initial capacity help?** A little, if you know the final size. `new StringBuilder(10_000)` avoids several buffer copies.

## Common trap

"Never use `+` with strings because it's slow." It's only a problem when repeated in a loop.
