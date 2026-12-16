---
id: switch
title: How is a switch expression different from a switch statement?
level: medium
java: 14 and later, patterns from 21
---

## Short answer

A switch expression produces a value and must cover every possible input. With arrow labels there is no fall-through, so no `break` is needed. Since Java 21, `switch` can also match on types and conditions.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class SwitchDemo {
    enum Size { SMALL, MEDIUM, LARGE }

    static int price(Size size) {
        return switch (size) {
            case SMALL -> 3;
            case MEDIUM -> 4;
            case LARGE -> {
                int base = 4;
                yield base + 1;
            }
        };
    }

    static String describe(Object o) {
        return switch (o) {
            case null -> "nothing";
            case Integer i when i < 0 -> "negative number";
            case Integer i -> "number " + i;
            case String s -> "text of length " + s.length();
            default -> "something else";
        };
    }

    public static void main(String[] args) {
        System.out.println(price(Size.LARGE));
        System.out.println(describe(-5));
        System.out.println(describe("java"));
        System.out.println(describe(null));
    }
}
```

```output
5
negative number
text of length 4
nothing
```

- **Exhaustive:** `price` has no `default`, because all the enum constants are covered. If someone adds `EXTRA_LARGE`, the method stops compiling until it's handled. With a `default`, you'd lose that warning.
- **`yield`** returns a value from a block inside a switch expression.
- **Order matters for patterns.** A general pattern placed before a more specific one is a compile error, because the second could never match.
- **`null`:** without `case null`, a `switch` on `null` throws a `NullPointerException`, as it always has.

</details>

## Likely follow-ups

- **What types can you switch on?** `byte`, `short`, `char`, `int` and their wrappers, strings and enums. Since Java 21, any reference type with patterns.
- **What is fall-through?** With the old `case X:` labels, execution continues into the next case unless there's a `break`. It's occasionally useful, but more often a bug.

## Common trap

Adding `default` to every switch over an enum "to be safe". It hides missing cases that the compiler would otherwise have reported.
