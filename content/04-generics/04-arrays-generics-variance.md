---
id: arrays-generics-variance
title: Why can you assign a String[] to an Object[], but not a List<String> to a List<Object>?
level: medium
java: 5 and later
---

## Short answer

Arrays are *covariant*, so the assignment compiles and a wrong write fails at run time. Generics are *invariant*, so the compiler stops the mistake before the program runs.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;

public class ArraysGenericsVariance {
    public static void main(String[] args) {
        Object[] objects = new String[1];
        try {
            objects[0] = 42;
        } catch (ArrayStoreException e) {
            System.out.println("array: failed at run time, " + e.getMessage());
        }

        List<String> strings = List.of("a");
        // List<Object> list = strings;      // doesn't compile
        List<? extends Object> readOnly = strings;
        System.out.println(readOnly.get(0));
    }
}
```

```output
array: failed at run time, java.lang.Integer
a
```

An array knows its element type at run time and checks every write. A `List` doesn't, because of type erasure. If the assignment were allowed, a wrong element would only be noticed much later, when someone reads it.

Arrays work this way because Java had no generics at first. It was the only way to write a method such as `sort(Object[])` that accepts any array.

</details>

## Likely follow-ups

- **Why can't you create a `List<String>[]`?** The array couldn't check its elements properly, since at run time it would only see `List`. Use a `List<List<String>>`.
- **When are arrays still the better choice?** For primitives, where an `int[]` avoids boxing, and for code where performance is critical.

## Common trap

Explaining it with "a `List<String>` isn't a `List<Object>`" and nothing more. Say what would go wrong if it were: someone could add an `Integer` to it.
