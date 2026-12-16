---
id: lru-cache
title: How would you implement an LRU cache in Java?
level: medium
java: all versions
---

## Short answer

Extend `LinkedHashMap` with access order turned on, and override `removeEldestEntry`. If the interviewer wants it from scratch, combine a hash map for finding entries with a doubly linked list for the order. Both give O(1).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class LruCache {
    static class Cache<K, V> extends LinkedHashMap<K, V> {
        private final int limit;
        Cache(int limit) {
            super(16, 0.75f, true);        // true: order by access, not by insertion
            this.limit = limit;
        }
        @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > limit; }
    }

    public static void main(String[] args) {
        Map<String, Integer> cache = new Cache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.get("a");                    // "a" is now the most recent
        cache.put("c", 3);                 // removes "b"
        System.out.println(cache);
    }
}
```

```output
{a=1, c=3}
```

**From scratch:** keep a `HashMap<K, Node>`, where each node has `key`, `value`, `previous` and `next`.

- `get`: find the node through the map, move it to the front of the list, return its value.
- `put`: add a node at the front. If there are too many, remove the last node from the list, and its key from the map.

The node needs its key so that you can remove it from the map. That detail is easy to forget. Two dummy nodes, at the start and the end, save you from most special cases.

</details>

## Likely follow-ups

- **Is this thread-safe?** No. With access order, even `get` changes the list. Wrap it with `Collections.synchronizedMap`.
- **What would you use in production?** Caffeine. It handles many threads well, supports expiry by time, and keeps statistics.

## Common trap

Forgetting the third constructor argument. Without it you get a cache that drops the *oldest* entry, even if it's used all the time.
