---
id: custom-collector
title: How would you split a stream into groups of three?
level: hard
java: 8 and later, gatherers from 24
---

## Short answer

There's no simple way before Java 24. You can write a collector with `Collector.of`, or work with indexes. Since Java 24, `stream.gather(Gatherers.windowFixed(3))` does exactly this.

<details>
<summary><strong>Deep dive</strong></summary>

A collector consists of up to four functions:

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collector;
import java.util.stream.IntStream;

public class CustomCollector {
    static <T> Collector<T, ?, List<List<T>>> chunks(int size) {
        return Collector.of(
                ArrayList::new,                                        // create an empty container
                (list, item) -> {                                      // add one element
                    if (list.isEmpty() || list.getLast().size() == size) list.add(new ArrayList<>());
                    list.getLast().add(item);
                },
                (a, b) -> { throw new UnsupportedOperationException("not for parallel streams"); });
    }

    public static void main(String[] args) {
        System.out.println(IntStream.rangeClosed(1, 7).boxed().collect(chunks(3)));

        List<Integer> list = IntStream.rangeClosed(1, 7).boxed().toList();
        System.out.println(IntStream.iterate(0, i -> i < list.size(), i -> i + 3)
                .mapToObj(i -> list.subList(i, Math.min(i + 3, list.size()))).toList());
    }
}
```

```output
[[1, 2, 3], [4, 5, 6], [7]]
[[1, 2, 3], [4, 5, 6], [7]]
```

The third function joins two partial containers in a parallel stream. An optional fourth turns the container into the final result.

**Gatherers** are the counterpart for *intermediate* steps. A collector ends the stream. A gatherer passes results on, can remember things between elements, and can stop early. Besides `windowFixed`, Java 24 includes `windowSliding`, `fold`, `scan` and `mapConcurrent`.

</details>

## Likely follow-ups

- **Why doesn't Java simply add more methods to `Stream`?** Each new method is permanent. With gatherers, libraries can add their own.
- **What does `windowSliding(2)` do with 1, 2, 3?** It gives `[1, 2]` and `[2, 3]`.

## Common trap

Writing a custom collector for something that `groupingBy`, `teeing` or `collectingAndThen` can already do. Check the built-in ones first.
