---
id: sequenced-collections
title: What are sequenced collections?
level: medium
java: 21 and later
---

## Short answer

Java 21 added interfaces for collections that have a defined order. `getFirst()`, `getLast()`, `addFirst()`, `removeLast()` and `reversed()` now work the same on lists, deques and linked sets and maps.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;

public class SequencedCollections {
    public static void main(String[] args) {
        List<String> list = new ArrayList<>(List.of("a", "b", "c"));
        System.out.println(list.getFirst() + list.getLast());
        System.out.println(list.reversed());

        LinkedHashSet<String> set = new LinkedHashSet<>(list);
        set.addFirst("c");
        System.out.println(set);

        LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
        map.put("x", 1);
        map.putFirst("w", 0);
        System.out.println(map.firstEntry() + " " + map.lastEntry());
    }
}
```

```output
ac
[c, b, a]
[c, a, b]
w=0 x=1
```

Before this, getting the last element was different for every type: `list.get(list.size() - 1)`, `deque.getLast()`, `sortedSet.last()`. For a `LinkedHashSet` you had to loop over all of it.

- `SequencedCollection` is implemented by `List`, `Deque` and, through `SequencedSet`, by `LinkedHashSet` and `SortedSet`.
- `SequencedMap` is implemented by `LinkedHashMap` and `SortedMap`.
- `reversed()` returns a view, not a copy.
- `getFirst()` on an empty collection throws a `NoSuchElementException`.

</details>

## Likely follow-ups

- **Does `HashSet` have these methods?** No. It has no defined order, so "first" wouldn't mean anything.
- **What if you call `addFirst` on a `TreeSet`?** It throws an `UnsupportedOperationException`, because the comparator decides the position.

## Common trap

Calling `list.reversed()` and expecting a separate copy. If you change the original, the reversed view changes too.
