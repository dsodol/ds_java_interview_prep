---
id: stream-to-map
title: What happens if Collectors.toMap finds the same key twice?
level: medium
java: 8 and later
---

## Short answer

It throws an `IllegalStateException`. Pass a third argument that says how to combine two values, such as `(a, b) -> a` to keep the first or `Integer::sum` to add them.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import static java.util.stream.Collectors.toMap;

public class StreamToMap {
    record Item(String name, int count) {}

    public static void main(String[] args) {
        List<Item> items = List.of(new Item("tea", 2), new Item("milk", 1), new Item("tea", 3));
        try {
            items.stream().collect(toMap(Item::name, Item::count));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        Map<String, Integer> totals = items.stream().collect(toMap(Item::name, Item::count, Integer::sum, LinkedHashMap::new));
        System.out.println(totals);
    }
}
```

```output
Duplicate key tea (attempted merging values 2 and 3)
{tea=5, milk=1}
```

Failing is a sensible default. Without it, data would disappear without anyone noticing.

**A second surprise:** `toMap` throws a `NullPointerException` if a *value* is `null`, even though a `HashMap` can store one. Filter those elements out first, or fill the map in a loop.

To look up objects by ID, use `toMap(User::id, u -> u)`. `Function.identity()` is the same as `u -> u`.

</details>

## Likely follow-ups

- **When do you use `groupingBy` instead?** When you want to keep all the values for a key.
- **How do you get a map you can't change?** `Collectors.toUnmodifiableMap(...)`, or `Map.copyOf(...)` around the result.

## Common trap

Adding `(a, b) -> a` just to get rid of the exception. First find out why there are duplicates. It may be a bug in the data.
