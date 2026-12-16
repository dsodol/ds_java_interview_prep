---
id: why-generics
title: What problem do generics solve?
level: easy
java: 5 and later
---

## Short answer

They let the compiler check which types go into and come out of a class or method. Mistakes show up when you compile instead of as a `ClassCastException` at run time, and you don't need casts.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class WhyGenerics {
    @SuppressWarnings({"rawtypes", "unchecked"})
    static void withoutGenerics() {
        List names = new ArrayList();
        names.add("Ada");
        names.add(42);
        try {
            for (Object o : names) System.out.println(((String) o).length());
        } catch (ClassCastException e) {
            System.out.println("failed at run time");
        }
    }

    public static void main(String[] args) {
        withoutGenerics();

        List<String> names = new ArrayList<>();
        names.add("Ada");
        // names.add(42);       // doesn't compile
        System.out.println(names.get(0).length());
    }
}
```

```output
3
failed at run time
3
```

A type without its parameter, such as plain `List`, is a *raw type*. Raw types exist only so that code from before Java 5 still compiles. They turn the checks off.

`List<Object>` is different from raw `List`. It's a checked list that may hold anything, and you can't assign a `List<String>` to it.

</details>

## Likely follow-ups

- **What does the diamond `<>` do?** It lets the compiler work out the type arguments from the context, so you don't repeat them.
- **What do `T`, `E`, `K` and `V` mean?** They're only naming habits: type, element, key and value.

## Common trap

Saying generics make code faster. The checks happen in the compiler, and the casts are still there in the bytecode.
