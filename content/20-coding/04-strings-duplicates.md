---
id: strings-duplicates
title: Find duplicates and the first character that doesn't repeat
level: easy
java: all versions
---

## Short answer

Count all characters in a `LinkedHashMap`, which keeps the order. Those with a count above one are duplicates, and the first with a count of one is the answer. That's two passes, O(n). To remove duplicates, use a `LinkedHashSet`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;
import java.util.stream.Collectors;

public class Duplicates {
    static Map<Character, Integer> count(String s) {
        Map<Character, Integer> count = new LinkedHashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        return count;
    }
    static Optional<Character> firstUnique(String s) {
        return count(s).entrySet().stream().filter(e -> e.getValue() == 1).map(Map.Entry::getKey).findFirst();
    }
    static Set<Integer> duplicates(int... numbers) {
        Set<Integer> seen = new HashSet<>(), twice = new TreeSet<>();
        for (int n : numbers) if (!seen.add(n)) twice.add(n);        // add returns false if it's already there
        return twice;
    }
    static int removeFromSorted(int[] a) {                          // without extra memory, returns the new length
        int end = 0;
        for (int n : a) if (end == 0 || a[end - 1] != n) a[end++] = n;
        return end;
    }

    public static void main(String[] args) {
        System.out.println(count("success"));
        System.out.println(firstUnique("success").orElseThrow() + " " + firstUnique("aabb").isPresent());
        System.out.println(duplicates(3, 1, 3, 2, 1));
        int[] sorted = {1, 1, 2, 3, 3};
        System.out.println(Arrays.toString(Arrays.copyOf(sorted, removeFromSorted(sorted))));
        System.out.println("banana".chars().distinct().mapToObj(Character::toString).collect(Collectors.joining()));
    }
}
```

```output
{s=3, u=1, c=2, e=1}
u false
[1, 3]
[1, 2, 3]
ban
```

| Need | Use |
|---|---|
| Is there any duplicate? | `Set.add` returns `false` |
| Keep the order | `LinkedHashSet`, `LinkedHashMap` |
| No extra memory | Sort first, then compare neighbors |

**In streams,** `distinct()` removes duplicates by `equals`.

</details>

## Likely follow-ups

- **How do you find the only number that appears once, if all others appear twice?** Connect all with `^` (XOR). Equal ones cancel each other out. O(1) memory.
- **How do you find the longest part without repeated characters?** With a sliding window and a map of the last positions.

## Common trap

Two loops inside each other with `indexOf`. It works, but is O(n²).
