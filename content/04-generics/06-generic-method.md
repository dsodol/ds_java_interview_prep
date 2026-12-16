---
id: generic-method
title: How do you write a generic method?
level: easy
java: 5 and later
---

## Short answer

Put the type parameter before the return type, as in `static <T> T firstOr(List<T> list, T other)`. The compiler normally works out `T` from the arguments, so callers don't have to write it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.Predicate;

public class GenericMethod {
    static <T> T firstOr(List<T> list, T other) {
        return list.isEmpty() ? other : list.get(0);
    }

    static <T> List<T> keep(List<T> list, Predicate<? super T> test) {
        List<T> result = new ArrayList<>();
        for (T item : list) if (test.test(item)) result.add(item);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(firstOr(List.of("a", "b"), "none"));
        System.out.println(firstOr(List.<Integer>of(), 0));
        System.out.println(keep(List.of(1, 2, 3, 4), n -> n % 2 == 0));
    }
}
```

```output
a
0
[2, 4]
```

The method's `T` has nothing to do with the class. A generic method can live in an ordinary class, and can be `static`.

A `static` method can't use the type parameter of its class, because that belongs to an instance. It has to declare its own.

`List.<Integer>of()` shows how to name the type yourself when the compiler can't work it out or you want to be clear.

</details>

## Likely follow-ups

- **When do you need a type parameter instead of a wildcard?** When the type appears more than once, for example in a parameter and in the return type. If it appears only once, a wildcard is enough.
- **What is type inference?** The compiler looks at the arguments and the place where the result is used, and picks the most specific types that fit.

## Common trap

Declaring `<T>` again on a method of a class that already has `<T>`. It creates a second, unrelated `T` that hides the first.
