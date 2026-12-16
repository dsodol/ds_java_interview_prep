---
id: map-types
title: What is the difference between HashMap, LinkedHashMap and TreeMap?
level: easy
java: all versions
---

## Short answer

`HashMap` has no useful order and is the fastest. `LinkedHashMap` remembers the order in which keys were added. `TreeMap` keeps keys sorted, with O(log n) operations and range queries.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class MapTypes {
    static void fill(Map<String, Integer> map) {
        for (String s : new String[] {"pear", "fig", "apple"}) map.put(s, s.length());
    }

    public static void main(String[] args) {
        Map<String, Integer> linked = new LinkedHashMap<>(), sorted = new TreeMap<>(), hash = new HashMap<>();
        fill(linked);
        fill(sorted);
        fill(hash);
        System.out.println(linked);
        System.out.println(sorted);
        System.out.println(hash.equals(linked) && linked.equals(sorted));
    }
}
```

```output
{pear=4, fig=3, apple=5}
{apple=5, fig=3, pear=4}
true
```

Map equality compares the entries and ignores the order.

**`null` keys:** `HashMap` and `LinkedHashMap` allow one. `TreeMap` with natural ordering throws, because it can't compare `null`. `ConcurrentHashMap` allows neither `null` keys nor values.

</details>

## Likely follow-ups

- **What is `Hashtable`?** An old class that locks the whole map for every call. Use `HashMap`, or `ConcurrentHashMap` with several threads.
- **Can you rely on the order of a `HashMap`?** No. It can change when the map grows, or between Java versions. Tests that depend on it fail at random.

## Common trap

Saying that `LinkedHashMap` is sorted. It's *ordered* by insertion. Only `TreeMap` sorts.
