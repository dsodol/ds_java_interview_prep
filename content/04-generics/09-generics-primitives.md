---
id: generics-primitives
title: Why can't you use int as a type argument, and what does it cost?
level: medium
java: 5 and later
---

## Short answer

Generic code works with `Object` after erasure, and primitives aren't objects. So `List<Integer>` stores references to boxed objects. That uses several times the memory of an `int[]` and makes access slower. Use arrays or `IntStream` when it matters.

<details>
<summary><strong>Deep dive</strong></summary>

On a typical 64-bit JVM with compressed references, one element costs about:

| | Memory per element | Access |
|---|---|---|
| `int[]` | 4 bytes | The values sit next to each other |
| `ArrayList<Integer>` | 4 bytes for the reference, plus 16 for the object | Follow a reference for every element |

Boxing also happens quietly in ordinary code:

```java
import java.util.stream.IntStream;
import java.util.stream.Stream;

public class GenericsPrimitives {
    public static void main(String[] args) {
        Long boxed = 0L;
        for (int i = 0; i < 1000; i++) boxed += i;     // a new Long in almost every pass
        long primitive = 0;
        for (int i = 0; i < 1000; i++) primitive += i; // no objects
        System.out.println(boxed == primitive);

        System.out.println(IntStream.rangeClosed(1, 4).sum());
        System.out.println(Stream.of(1, 2, 3, 4).mapToInt(Integer::intValue).sum());
    }
}
```

```output
true
10
10
```

That's why the JDK has special versions for primitives, such as `IntStream`, `ToIntFunction`, `OptionalInt` and `LongAdder`.

**What's coming:** Project Valhalla adds value objects, which have no identity. The JVM can then store them more compactly. A first preview is planned for Java 28. Generics over primitives are a later goal.

</details>

## Likely follow-ups

- **When should you worry about boxing?** In loops that run millions of times and in large collections. Elsewhere, pick the clearer code and measure.
- **Are there collections for primitives?** Yes, in libraries such as Eclipse Collections and fastutil.

## Common trap

Declaring a running total as `Long` or `Integer` by accident. One letter turns a fast loop into one that creates an object each time.
