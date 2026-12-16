---
id: stream-internals
title: What are stateful operations and stream characteristics?
level: hard
java: 8 and later
---

## Short answer

`filter` and `map` handle each element alone: they're stateless. `sorted`, `distinct`, `limit` and `skip` must remember something about others: they're stateful, and slow down parallel streams. Characteristics such as `SIZED` or `SORTED` tell the stream about its source, so it can skip work.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;
import java.util.stream.*;

public class StreamInternals {
    static boolean has(Stream<?> s, int characteristic) { return s.spliterator().hasCharacteristics(characteristic); }

    public static void main(String[] args) {
        List<Integer> list = List.of(3, 1, 2);
        System.out.println("list sized: " + has(list.stream(), Spliterator.SIZED));
        System.out.println("after map: " + has(list.stream().map(n -> n + 1), Spliterator.SIZED));
        System.out.println("after filter: " + has(list.stream().filter(n -> n > 1), Spliterator.SIZED));
        System.out.println("tree set sorted: " + has(new TreeSet<>(list).stream(), Spliterator.SORTED));

        Spliterator<Integer> right = new ArrayList<>(List.of(1, 2, 3, 4)).spliterator();
        Spliterator<Integer> left = right.trySplit();                       // how parallel streams share the work
        left.forEachRemaining(n -> System.out.print(n + " "));
        System.out.print("| ");
        right.forEachRemaining(n -> System.out.print(n + " "));
        System.out.println();
    }
}
```

```output
list sized: true
after map: true
after filter: false
tree set sorted: true
1 2 | 3 4 
```

| Characteristic | What the stream can do with it |
|---|---|
| `SIZED` | Create the result array in the right size. `count()` needs no loop |
| `SUBSIZED` | The parts of a split also know their size |
| `SORTED` | `sorted()` does nothing |
| `DISTINCT` | `distinct()` does nothing |
| `ORDERED` | The order must be kept |

**Why are stateful operations hard in parallel?** For `limit(10)` on an ordered stream, the parts must agree on which are the *first* ten. `unordered()` removes that duty, and can make `distinct` and `limit` much faster.

**Collectors have characteristics too:** `CONCURRENT` (several threads can fill one container), `UNORDERED`, and `IDENTITY_FINISH` (no last step needed).

</details>

## Likely follow-ups

- **Why does an `ArrayList` split better than a `LinkedList`?** It can be cut in the middle at once. A linked list has to be walked through first.
- **When would you write your own `Spliterator`?** To stream from a special source, such as pages of a web service. `Spliterators.AbstractSpliterator` helps.

## Common trap

Assuming that `filter` keeps the size. After it, nobody knows how many elements are left.
