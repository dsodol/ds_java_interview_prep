---
id: stream-basics
title: What is a stream, and what are intermediate and terminal operations?
level: easy
java: 8 and later
---

## Short answer

A stream is a pipeline that processes elements from a source. Intermediate operations such as `filter` and `map` describe the steps and return another stream. Nothing happens until a terminal operation such as `toList` or `count` asks for the result.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.stream.Stream;

public class StreamBasics {
    record Order(String customer, int total) {}

    public static void main(String[] args) {
        List<Order> orders = List.of(new Order("Ada", 50), new Order("Bob", 20), new Order("Ada", 70));

        List<String> big = orders.stream()          // source
                .filter(o -> o.total() > 30)        // intermediate
                .map(Order::customer)               // intermediate
                .distinct()                         // intermediate
                .toList();                          // terminal
        System.out.println(big);
        System.out.println(orders.stream().mapToInt(Order::total).sum());

        Stream<Order> stream = orders.stream();
        stream.count();
        try {
            stream.count();
        } catch (IllegalStateException e) {
            System.out.println("a stream can be used only once");
        }
    }
}
```

```output
[Ada]
140
a stream can be used only once
```

- **A stream doesn't store data** and doesn't change its source.
- **Intermediate:** `filter`, `map`, `flatMap`, `sorted`, `distinct`, `limit`, `skip`, `peek`.
- **Terminal:** `toList`, `collect`, `forEach`, `reduce`, `count`, `findFirst`, `anyMatch`, `min`, `max`.

</details>

## Likely follow-ups

- **What's the difference between a stream and a collection?** A collection holds elements. A stream is a one-time computation over them, and can even be endless, as with `Stream.iterate`.
- **What's the difference between `findFirst` and `findAny`?** Only parallel streams show one. `findAny` may return whichever match is found first.

## Common trap

Using `forEach` to add to a list. That's what `toList()` and `collect` are for, and they also work in parallel.
