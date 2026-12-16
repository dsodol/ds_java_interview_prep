---
id: map-compute-merge
title: How do you count words with a Map in modern Java?
level: medium
java: 8 and later
---

## Short answer

Use `map.merge(word, 1, Integer::sum)`. It puts 1 if the key is new, and adds 1 to the old value otherwise. For a map of lists, use `computeIfAbsent(key, k -> new ArrayList<>()).add(value)`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class MapComputeMerge {
    public static void main(String[] args) {
        Map<String, Integer> counts = new TreeMap<>();
        Map<Integer, List<String>> byLength = new TreeMap<>();

        for (String word : "to be or not to be".split(" ")) {
            counts.merge(word, 1, Integer::sum);
            byLength.computeIfAbsent(word.length(), k -> new ArrayList<>()).add(word);
        }
        System.out.println(counts);
        System.out.println(byLength);

        counts.computeIfPresent("not", (word, n) -> n == 1 ? null : n - 1);
        System.out.println(counts);
    }
}
```

```output
{be=2, not=1, or=1, to=2}
{2=[to, be, or, to, be], 3=[not]}
{be=2, or=1, to=2}
```

| Method | What it does |
|---|---|
| `getOrDefault(k, d)` | Returns a default, doesn't store it |
| `putIfAbsent(k, v)` | Stores `v` if the key is missing |
| `computeIfAbsent(k, f)` | Creates and stores the value only if it's missing |
| `merge(k, v, f)` | Stores `v`, or combines it with the old value |

Returning `null` from `compute`, `computeIfPresent` or `merge` removes the entry.

On a `ConcurrentHashMap` these calls are atomic, which makes them a safe replacement for "get, change, put".

</details>

## Likely follow-ups

- **What's the difference between `putIfAbsent` and `computeIfAbsent`?** With `putIfAbsent`, the value is always created, even if it isn't needed. They also return different things for a new key: `null` and the new value.
- **Could you use streams?** Yes: `Collectors.groupingBy(w -> w, Collectors.counting())`. It gives `Long` values.

## Common trap

Writing `if (map.containsKey(k)) map.put(k, map.get(k) + 1) else ...`. It's correct, but does three lookups and isn't safe with several threads.
