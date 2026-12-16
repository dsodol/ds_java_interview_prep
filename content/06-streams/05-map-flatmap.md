---
id: map-flatmap
title: What is the difference between map and flatMap?
level: easy
java: 8 and later
---

## Short answer

`map` turns each element into exactly one result. `flatMap` turns each element into a stream of results, which can have none, one or many, and joins them into one stream. Use it when `map` would give you a list of lists.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.stream.Stream;

public class MapFlatmap {
    record Order(String id, List<String> items) {}

    public static void main(String[] args) {
        List<Order> orders = List.of(new Order("1", List.of("tea", "milk")), new Order("2", List.of("milk", "bread")));

        System.out.println(orders.stream().map(Order::items).toList());
        System.out.println(orders.stream().flatMap(o -> o.items().stream()).distinct().toList());

        System.out.println(Stream.of("1", "x", "3")
                .flatMap(s -> {
                    try { return Stream.of(Integer.parseInt(s)); }
                    catch (NumberFormatException e) { return Stream.empty(); }
                }).toList());
    }
}
```

```output
[[tea, milk], [milk, bread]]
[tea, milk, bread]
[1, 3]
```

The last example shows that `flatMap` can also drop elements. An empty stream adds nothing to the result.

`mapMulti`, added in Java 16, does the same without creating a small stream for each element: `.mapMulti((order, sink) -> order.items().forEach(sink))`.

</details>

## Likely follow-ups

- **What does `flatMap` mean for `Optional`?** The same idea: if the function already returns an `Optional`, you get that one instead of an `Optional` inside another.
- **Where else does this idea appear?** `CompletableFuture.thenCompose` is the `flatMap` of futures, and `thenApply` is the `map`.

## Common trap

Calling `flatMap` on something that isn't nested. If each element gives exactly one value, `map` is right.
