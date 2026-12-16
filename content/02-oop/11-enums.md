---
id: enums
title: What can a Java enum do beyond listing constants?
level: medium
java: 5 and later
---

## Short answer

An enum is a full class with a fixed set of instances. It can have fields, constructors and methods, implement interfaces, and give each constant its own behavior. Each constant exists once per class loader, so comparing with `==` is safe.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.EnumMap;
import java.util.Map;

public class Enums {
    enum Operation {
        ADD("+") { int apply(int a, int b) { return a + b; } },
        MULTIPLY("*") { int apply(int a, int b) { return a * b; } };

        private final String symbol;
        Operation(String symbol) { this.symbol = symbol; }
        abstract int apply(int a, int b);
    }

    public static void main(String[] args) {
        Map<Operation, Integer> results = new EnumMap<>(Operation.class);
        for (Operation op : Operation.values()) {
            results.put(op, op.apply(3, 4));
            System.out.println("3 " + op.symbol + " 4 = " + results.get(op));
        }
        System.out.println(results);
        System.out.println(Operation.valueOf("ADD") == Operation.ADD);
    }
}
```

```output
3 + 4 = 7
3 * 4 = 12
{ADD=7, MULTIPLY=12}
true
```

- **`EnumMap` and `EnumSet`** are faster and smaller than `HashMap` and `HashSet` for enum keys. They use an array or bits indexed by the constant's position.
- **An enum can't extend a class**, because it already extends `java.lang.Enum`. It can implement interfaces.
- **`values()`** returns a new array each time, so keep the result if you call it in a busy loop.
- **`valueOf("OTHER")`** throws an `IllegalArgumentException` for an unknown name. Handle that when the text comes from outside.

</details>

## Likely follow-ups

- **Why is an enum a good way to write a singleton?** The JVM guarantees one instance and creates it safely with several threads. Serialization and reflection can't create a second one.
- **Why shouldn't you store `ordinal()` in a database?** It's the position in the source file. Reordering or inserting a constant changes the meaning of existing rows. Store the name or your own code.

## Common trap

With JPA, `@Enumerated` stores the ordinal unless you specify `EnumType.STRING`.
