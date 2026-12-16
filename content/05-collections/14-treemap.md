---
id: treemap
title: What can TreeMap do that HashMap can't?
level: medium
java: 6 and later
---

## Short answer

It keeps keys sorted, so it can answer questions such as "the largest key up to x" or "all entries between a and b". It's a red-black tree, so each operation costs O(log n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.TreeMap;

public class TreeMapDemo {
    public static void main(String[] args) {
        TreeMap<Integer, String> grades = new TreeMap<>();
        grades.put(0, "F");
        grades.put(60, "C");
        grades.put(75, "B");
        grades.put(90, "A");

        System.out.println(grades.floorEntry(82).getValue());
        System.out.println(grades.ceilingKey(61));
        System.out.println(grades.headMap(75));
        System.out.println(grades.tailMap(75, true));
        System.out.println(grades.firstKey() + " " + grades.lastEntry().getValue());
    }
}
```

```output
B
75
{0=F, 60=C}
{75=B, 90=A}
0 A
```

`floorEntry` is the neat solution for anything with steps: grades, tax brackets, shipping prices, or which price was valid on a date.

`headMap`, `tailMap` and `subMap` are *views*. They don't copy anything, and changes go through to the original.

The tree rebalances itself after each insert and delete, so it never turns into a long chain, even if you add keys in sorted order.

</details>

## Likely follow-ups

- **How does it decide that two keys are the same?** With `compareTo` or the comparator, not with `equals`.
- **Is there a version for several threads?** `ConcurrentSkipListMap`. It has the same navigation methods.

## Common trap

Using a `TreeMap` just to print the result in order. Sorting the keys of a `HashMap` once at the end is usually cheaper.
