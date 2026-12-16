---
id: method-references
title: What kinds of method references are there?
level: easy
java: 8 and later
---

## Short answer

Four: a static method (`Integer::parseInt`), a method of a particular object (`System.out::println`), a method of the element itself (`String::toUpperCase`), and a constructor (`ArrayList::new`). Each is a shorter form of a lambda that only calls one method.

<details>
<summary><strong>Deep dive</strong></summary>

| Kind | Reference | Same as |
|---|---|---|
| Static method | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| Particular object | `log::add` | `s -> log.add(s)` |
| Element itself | `String::toUpperCase` | `s -> s.toUpperCase()` |
| Constructor | `StringBuilder::new` | `s -> new StringBuilder(s)` |

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiPredicate;
import java.util.function.Supplier;

public class MethodReferences {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        List.of("3", "1", "2").stream().map(Integer::parseInt).sorted().map(String::valueOf).forEach(log::add);
        System.out.println(log);

        BiPredicate<String, String> starts = String::startsWith;
        System.out.println(starts.test("java", "ja"));

        String text = "old";
        Supplier<String> upper = text::toUpperCase;
        Supplier<List<String>> create = ArrayList::new;
        System.out.println(upper.get() + " " + create.get());
    }
}
```

```output
[1, 2, 3]
true
OLD []
```

The third kind can be confusing. In `String::startsWith`, the *first* argument becomes the object that the method is called on.

</details>

## Likely follow-ups

- **When is a lambda better?** When it has to do more than call one method, or when the class name is so long that the reference is harder to read.
- **When is the object before `::` evaluated?** Once, when the reference is created. With `() -> user.name()`, `user` is read each time it runs.

## Common trap

`Integer::toString` doesn't compile as a `Function<Integer, String>`. It could mean the instance method or the static `toString(int)`. Use `String::valueOf`.
