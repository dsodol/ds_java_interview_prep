---
id: collections-framework
title: How is the collections framework organized?
level: easy
java: all versions
---

## Short answer

`Collection` is the root of `List`, `Set` and `Queue`, and itself extends `Iterable`. `Map` stands apart. `Collections`, with an s, is a helper class with static methods such as `sort` and `unmodifiableList`.

<details>
<summary><strong>Deep dive</strong></summary>

```
Iterable
└── Collection
    ├── List     ArrayList, LinkedList, (Vector, Stack)
    ├── Set      HashSet, LinkedHashSet, EnumSet
    │   └── SortedSet → NavigableSet     TreeSet
    └── Queue    PriorityQueue
        └── Deque    ArrayDeque, LinkedList
Map              HashMap, LinkedHashMap, EnumMap, (Hashtable)
└── SortedMap → NavigableMap     TreeMap
```

```java
import java.util.*;

public class CollectionsFramework {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(List.of(3, 1, 2, 3));
        Collections.sort(list);
        Collections.reverse(list);
        System.out.println(list + " " + Collections.max(list) + " " + Collections.frequency(list, 3));

        Collections.swap(list, 0, 3);
        System.out.println(list + " " + Collections.disjoint(list, Set.of(8, 9)));
        System.out.println(Collections.nCopies(3, "x") + " " + Collections.emptyList());
    }
}
```

```output
[3, 3, 2, 1] 3 2
[1, 3, 2, 3] true
[x, x, x] []
```

**The old ones in parentheses** come from Java 1.0. `Vector` is like `ArrayList`, and `Hashtable` like `HashMap`, but with a lock around each method. They aren't officially deprecated, because much old code uses them, but there's no reason to use them in new code.

</details>

## Likely follow-ups

- **Why isn't `Map` a `Collection`?** It works with pairs. `add(element)` would make no sense for it.
- **What's the difference between `Set` and `List`?** A set has no duplicates and usually no index. A list has both.
- **Which should a method accept?** The most general type that's enough, such as `Collection<String>` or `Iterable<String>`.

## Common trap

Answering the question about `Collection` and `Collections` with the same definition. One is an interface, the other a class full of helper methods.
