---
id: concurrent-modification
title: Why do you get a ConcurrentModificationException with only one thread?
level: medium
java: all versions
---

## Short answer

Because the list was changed while a for-each loop was going over it. The iterator notices that the collection changed behind its back and fails on the next step. Use `removeIf`, or the iterator's own `remove()`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.List;

public class ConcurrentModification {
    static void removeInLoop(String target) {
        List<String> list = new ArrayList<>(List.of("a", "b", "c"));
        try {
            for (String s : list) if (s.equals(target)) list.remove(s);
            System.out.println("no exception: " + list);
        } catch (ConcurrentModificationException e) {
            System.out.println("failed: " + list);
        }
    }

    public static void main(String[] args) {
        removeInLoop("a");
        removeInLoop("b");

        List<String> list = new ArrayList<>(List.of("a", "b", "c"));
        list.removeIf(s -> s.equals("a"));
        System.out.println(list);
    }
}
```

```output
failed: [b, c]
no exception: [a, c]
[b, c]
```

Each collection counts its structural changes in `modCount`. The iterator remembers the count from when it was created and compares it in `next()`.

**Why does removing "b" go unnoticed?** After the removal the size is 2, and the iterator has already returned 2 elements. `hasNext()` says it's finished, so `next()` never runs the check. "c" was skipped without any warning.

This behavior is called *fail-fast*. It's there to help you find bugs, and there's no guarantee that it catches every one.

</details>

## Likely follow-ups

- **How do concurrent collections behave?** Their iterators never throw this exception. `ConcurrentHashMap` may or may not show changes made during the loop. `CopyOnWriteArrayList` iterates over a snapshot.
- **Does changing a value in a map while iterating count?** `entry.setValue(...)` is fine. Adding or removing keys isn't.

## Common trap

Saying it always means a threading problem. The name suggests that, but the usual cause is a loop that changes its own list.
