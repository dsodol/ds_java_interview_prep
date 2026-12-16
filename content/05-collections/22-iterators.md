---
id: iterators
title: What is the difference between Iterator, ListIterator, Enumeration and Iterable?
level: easy
java: all versions
---

## Short answer

An `Iterator` goes forward and can remove elements. A `ListIterator` also goes backward, and can add and replace. `Enumeration` is the old version without `remove`. `Iterable` is what you implement so that your class works in a for-each loop.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class Iterators {
    record Countdown(int from) implements Iterable<Integer> {
        public Iterator<Integer> iterator() {
            return new Iterator<>() {
                int next = from;
                public boolean hasNext() { return next > 0; }
                public Integer next() {
                    if (!hasNext()) throw new NoSuchElementException();
                    return next--;
                }
            };
        }
    }

    public static void main(String[] args) {
        for (int i : new Countdown(3)) System.out.print(i + " ");
        System.out.println();

        List<String> list = new ArrayList<>(List.of("a", "bb", "c"));
        Iterator<String> it = list.iterator();
        while (it.hasNext()) if (it.next().length() > 1) it.remove();      // allowed while iterating

        ListIterator<String> both = list.listIterator(list.size());
        while (both.hasPrevious()) both.set(both.previous().toUpperCase());
        System.out.println(list);
    }
}
```

```output
3 2 1 
[A, C]
```

**Fail-fast or not?**

| | If the collection changes during the loop | Example |
|---|---|---|
| Fail-fast | `ConcurrentModificationException` | `ArrayList`, `HashMap` |
| Snapshot | Shows the old state | `CopyOnWriteArrayList` |
| Weakly consistent | May or may not show changes | `ConcurrentHashMap` |

The last two are often called *fail-safe*. The documentation doesn't use that word.

**Why return a new iterator each time?** So that two loops over the same object don't disturb each other.

</details>

## Likely follow-ups

- **What's the difference between an `Iterable` and an `Iterator`?** An `Iterable` can be gone through again and again. An `Iterator` is one walk and then used up.
- **What is a `Spliterator`?** An iterator that can also split itself in two. Streams use it, especially for parallel work.

## Common trap

Calling `next()` twice per round, as in `if (it.next() != null) use(it.next())`. You skip every second element.
