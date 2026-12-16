---
id: stream-reduce
title: What is the difference between reduce and collect?
level: medium
java: 8 and later
---

## Short answer

`reduce` combines values into a new one, such as a sum or a maximum. `collect` fills a container, such as a list or a map. Use `reduce` for immutable values and `collect` when the result is something you add to.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

public class StreamReduce {
    public static void main(String[] args) {
        List<Integer> numbers = List.of(3, 5, 2);
        System.out.println(numbers.stream().reduce(0, Integer::sum));
        System.out.println(numbers.stream().reduce(Integer::max).get());

        System.out.println(IntStream.rangeClosed(1, 4).reduce(0, (a, b) -> a - b));
        System.out.println(IntStream.rangeClosed(1, 4).parallel().reduce(0, (a, b) -> a - b) == -10);

        System.out.println(List.of("a", "b", "c").stream().collect(Collectors.joining(", ", "[", "]")));
    }
}
```

```output
10
5
-10
false
[a, b, c]
```

**The rules for `reduce`**

- The starting value must not change the result: 0 for a sum, 1 for a product, `""` for text.
- The function must be *associative*: `(a + b) + c` equals `a + (b + c)`. Subtraction isn't, so the parallel version above gives a different answer.

**Why not `reduce` for strings?** `reduce("", String::concat)` copies all the text in every step, so it's O(n²). `joining` uses a single builder.

`max`, `min`, `sum` and `count` are ready-made reductions. Prefer them when one fits.

</details>

## Likely follow-ups

- **Why does the version without a starting value return an `Optional`?** Because the stream may be empty.
- **What is the third argument of `reduce` for?** It combines partial results in a parallel stream, when the result type differs from the element type.

## Common trap

Changing the starting object, as in `reduce(new ArrayList<>(), (list, x) -> { list.add(x); return list; }, ...)`. It may work in order, and breaks in parallel.
