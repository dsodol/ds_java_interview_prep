---
id: memory-leak
title: How can Java have memory leaks if it has a garbage collector?
level: easy
java: all versions
---

## Short answer

The collector removes only objects that can't be reached. If your program keeps a reference to something it no longer needs, that object stays forever. Typical causes are static collections, caches without a limit, listeners that are never removed, and `ThreadLocal`s.

<details>
<summary><strong>Deep dive</strong></summary>

| Cause | Fix |
|---|---|
| A static `Map` that only grows | Limit the size and time, for example with Caffeine |
| A listener that is registered and never removed | Remove it when its owner goes away |
| A `ThreadLocal` in a thread pool | Call `remove()` in `finally` |
| A key without `equals` and `hashCode`, so every `put` adds an entry | Use a record or a string |
| A small inner object that holds a large outer one | Make the nested class `static` |
| Unclosed connections and streams | `try`-with-resources |

```java
import java.util.HashMap;
import java.util.Map;

public class MemoryLeak {
    static class UserKey {                       // no equals and hashCode
        final int id;
        UserKey(int id) { this.id = id; }
    }
    static final Map<UserKey, String> CACHE = new HashMap<>();

    static String load(int id) { return CACHE.computeIfAbsent(new UserKey(id), k -> "user " + id); }

    public static void main(String[] args) {
        for (int i = 0; i < 1000; i++) load(1);
        System.out.println(CACHE.size());
    }
}
```

```output
1000
```

The same user was loaded 1,000 times and is in the cache 1,000 times. As a record, `UserKey` would give 1.

**How to recognize a leak:** look at the memory in use *right after* each full collection. If that line keeps rising over hours or days, something is being held.

</details>

## Likely follow-ups

- **How do you find the cause?** Take two heap dumps some time apart, compare which classes grew, and follow the path from those objects to a root in Eclipse MAT or VisualVM.
- **Is high memory use always a leak?** No. The JVM uses the heap it's allowed to. Memory that goes down after a collection is fine.

## Common trap

"Java can't have memory leaks." It can't have *unreachable* ones. Objects that are reachable but useless are still leaks.
