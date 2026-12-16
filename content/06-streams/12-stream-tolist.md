---
id: stream-tolist
title: What is the difference between stream.toList() and collect(Collectors.toList())?
level: medium
java: 16 and later
---

## Short answer

`toList()` returns a list that can't be changed. `Collectors.toList()` currently returns an `ArrayList`, but its documentation makes no promise about that. If you need to change the list, use `Collectors.toCollection(ArrayList::new)`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class StreamToList {
    static void tryAdd(String name, List<String> list) {
        try { list.add("x"); System.out.println(name + " can be changed"); }
        catch (UnsupportedOperationException e) { System.out.println(name + " can't be changed"); }
    }

    public static void main(String[] args) {
        tryAdd("toList()", Stream.of("a").toList());
        tryAdd("Collectors.toList()", Stream.of("a").collect(Collectors.toList()));
        tryAdd("toCollection", Stream.of("a").collect(Collectors.toCollection(ArrayList::new)));

        System.out.println(Stream.of("a", null).toList());
        try {
            Stream.of("a", null).collect(Collectors.toUnmodifiableList());
        } catch (NullPointerException e) {
            System.out.println("toUnmodifiableList() rejects null");
        }
    }
}
```

```output
toList() can't be changed
Collectors.toList() can be changed
toCollection can be changed
[a, null]
toUnmodifiableList() rejects null
```

Prefer `toList()`. It's shorter, a little faster, and protects the result from being changed by accident.

**When you upgrade old code,** be careful with replacing `collect(Collectors.toList())` everywhere. Code that adds to or sorts the list afterwards compiles and then fails at run time.

</details>

## Likely follow-ups

- **Does `toList()` copy the elements?** It copies the references into a new list. The objects themselves are shared.
- **How do you get an array?** `stream.toArray(String[]::new)`.

## Common trap

Treating them as identical because the tests pass. The difference shows only when someone changes the list later.
