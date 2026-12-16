---
id: immutable-lists
title: What is the difference between List.of, Arrays.asList and Collections.unmodifiableList?
level: easy
java: 9 and later
---

## Short answer

`List.of` creates a list that never changes and rejects `null`. `Arrays.asList` is a fixed-size view of an array: you can replace elements but not add or remove. `unmodifiableList` is a read-only view, and changes to the original list show through.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class ImmutableLists {
    static void tryAdd(String name, List<String> list) {
        try { list.add("x"); System.out.println(name + ": added"); }
        catch (UnsupportedOperationException e) { System.out.println(name + ": can't add"); }
    }

    public static void main(String[] args) {
        String[] array = {"a", "b"};
        List<String> view = Arrays.asList(array);
        view.set(0, "changed");
        System.out.println(array[0]);

        List<String> original = new ArrayList<>(List.of("a"));
        List<String> readOnly = Collections.unmodifiableList(original);
        List<String> copy = List.copyOf(original);
        original.add("b");
        System.out.println(readOnly + " " + copy);

        tryAdd("asList", view);
        tryAdd("unmodifiableList", readOnly);
        tryAdd("List.of", List.of("a"));
    }
}
```

```output
changed
[a, b] [a]
asList: can't add
unmodifiableList: can't add
List.of: can't add
```

To store a list safely in your own class, use `List.copyOf`. It makes a real copy, or returns the same list if it's already immutable.

None of these protect the *elements*. If they're mutable objects, anyone can still change them.

</details>

## Likely follow-ups

- **What does `Arrays.asList(new int[] {1, 2})` give you?** A list with one element, the array itself, because `int` can't be a type argument. Use `Arrays.stream(array).boxed().toList()`.
- **What does `stream.toList()` return?** Also a list you can't change, but it allows `null`.

## Common trap

Calling `unmodifiableList` immutable. Whoever holds the original can still change what you see.
