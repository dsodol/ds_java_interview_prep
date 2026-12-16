---
id: random-numbers
title: How do you create random numbers in Java?
level: easy
java: all versions
---

## Short answer

`ThreadLocalRandom.current().nextInt(1, 7)` for everyday use, `SecureRandom` for passwords and tokens, and `new Random(seed)` when you need the same sequence again, such as in tests. `Random` is predictable, so never use it for security.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

public class RandomNumbers {
    public static void main(String[] args) {
        int dice = ThreadLocalRandom.current().nextInt(1, 7);             // 1 to 6: the upper limit isn't included
        System.out.println(dice >= 1 && dice <= 6);

        Random a = new Random(42), b = new Random(42);
        System.out.println(a.nextInt(1000) == b.nextInt(1000));          // the same seed gives the same numbers

        byte[] token = new byte[16];
        new SecureRandom().nextBytes(token);
        System.out.println(HexFormat.of().formatHex(token).length());

        List<Integer> cards = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        Collections.shuffle(cards, new Random(7));
        System.out.println(cards.size() + " " + UUID.randomUUID().version());
        System.out.println(new Random().ints(10, 0, 100).sorted().count());
    }
}
```

```output
true
true
32
5 4
10
```

| Class | For |
|---|---|
| `ThreadLocalRandom` | Games, waiting times, tests, with many threads |
| `Random` | Repeatable sequences with a seed |
| `SecureRandom` | Passwords, tokens, keys |
| `Math.random()` | A quick `double` from 0 to 1 |
| `UUID.randomUUID()` | Unique IDs. Uses `SecureRandom` |

Since Java 17, `RandomGenerator` is a common interface for all of them, with newer algorithms.

</details>

## Likely follow-ups

- **How do you test code that uses random numbers?** Pass in the generator and use a fixed seed in the test.
- **Is `nextInt() % 6` all right?** No. The result can be negative, and the numbers aren't equally likely.

## Common trap

Creating a `new Random()` in each round of a loop. Keep one and reuse it.
