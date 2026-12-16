---
id: collection-views
title: What does subList return, and what is a view?
level: medium
java: all versions
---

## Short answer

A view shows part of another collection without copying it. Changes go through in both directions. `subList`, `keySet`, `Arrays.asList` and `reversed` return views. If the original changes its size in another way, a `subList` becomes unusable.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class CollectionViews {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(List.of(0, 1, 2, 3, 4, 5));
        List<Integer> middle = list.subList(2, 5);
        middle.set(0, 99);
        System.out.println(list);

        middle.clear();                                     // removes a range from the original
        System.out.println(list);

        List<Integer> part = list.subList(0, 2);
        list.add(7);
        try {
            part.size();
        } catch (ConcurrentModificationException e) {
            System.out.println("the view is no longer valid");
        }

        Map<String, Integer> stock = new HashMap<>(Map.of("tea", 0, "milk", 3));
        stock.values().removeIf(n -> n == 0);               // removes entries from the map
        System.out.println(stock);
    }
}
```

```output
[0, 1, 99, 3, 4, 5]
[0, 1, 5]
the view is no longer valid
{milk=3}
```

**Useful:** `list.subList(a, b).clear()` is the standard way to remove a range. `map.keySet().retainAll(allowed)` keeps only certain keys.

**A hidden memory problem:** a small `subList` keeps the complete original list alive. If you store it for longer, make a copy with `List.copyOf(...)`.

</details>

## Likely follow-ups

- **Which methods return a copy?** `List.copyOf`, `new ArrayList<>(...)`, `stream().toList()`, and `String.substring` since Java 7.
- **How do you split a list into parts of 100?** With `subList` in a loop. Copy the parts if you pass them to other threads.

## Common trap

Returning a `subList` from a method of your API. Callers don't expect that their changes reach your list.
