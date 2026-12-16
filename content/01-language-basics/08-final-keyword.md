---
id: final-keyword
title: What does final mean on a variable, a method and a class?
level: easy
java: all versions
---

## Short answer

A `final` variable can be assigned only once, a `final` method can't be overridden, and a `final` class can't be extended. On a variable that holds an object, `final` fixes the reference, not the object's content.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class FinalKeyword {
    public static void main(String[] args) {
        final List<String> names = new ArrayList<>();

        names.add("Ada");      // allowed: changes the list
        // names = List.of();  // doesn't compile: reassigns the variable

        System.out.println(names);
    }
}
```

```output
[Ada]
```

- **Fields:** a `final` field must be assigned exactly once, by the end of every constructor. Once construction is finished, other threads see its correct value without synchronization, as long as the constructor didn't let `this` escape.
- **Local variables and parameters:** `final` is optional. Lambdas and inner classes can only use local variables that are `final` or *effectively final*, meaning never reassigned.
- **Methods and classes:** use `final` when a subclass could break something, as with `String`. Records are always `final`, and so are enums whose constants have no bodies of their own.

</details>

## Likely follow-ups

- **What's the difference between `final`, `finally` and `finalize`?** `finally` is the block that runs after `try`. `finalize()` was a cleanup method called by the garbage collector. It's deprecated for removal, and you should use `try`-with-resources instead.
- **How do you make the list itself unchangeable?** Use `List.of(...)` or `List.copyOf(...)`.
- **Can an abstract class be `final`?** No. An abstract class exists to be extended, so the compiler rejects the combination.

## Common trap

"The list is `final`, so nobody can modify it." Anyone with the reference can still add and remove elements.
