---
id: bounded-types
title: What does <T extends Comparable<T>> mean?
level: medium
java: 5 and later
---

## Short answer

`T` can be any type that can be compared with itself. The bound lets the method call `compareTo` on its values, and stops callers from passing a type that can't be compared.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;

public class BoundedTypes {
    static <T extends Comparable<? super T>> T max(List<T> items) {
        T best = items.get(0);
        for (T item : items) if (item.compareTo(best) > 0) best = item;
        return best;
    }

    static <T extends Number & Comparable<T>> String describe(T a, T b) {
        return a.compareTo(b) > 0 ? "first, by " + (a.doubleValue() - b.doubleValue()) : "second or equal";
    }

    public static void main(String[] args) {
        System.out.println(max(List.of(3, 9, 4)));
        System.out.println(max(List.of("pear", "apple")));
        System.out.println(describe(7, 5));
        // max(List.of(new Object()));     // doesn't compile
    }
}
```

```output
9
pear
first, by 2.0
```

- Without a bound, `T` offers only the methods of `Object`.
- `extends` is used for both classes and interfaces here.
- Join several bounds with `&`. If one is a class, it must come first.
- `Comparable<? super T>` is the more flexible form. It also accepts a type whose *parent* implements `Comparable`, such as `java.sql.Timestamp`, which inherits it from `java.util.Date`.

</details>

## Likely follow-ups

- **What does erasure do with a bound?** `T` becomes the first bound instead of `Object`, here `Comparable`.
- **Is there `<T super Integer>`?** No. `super` works only with wildcards.

## Common trap

Mixing up the two uses of `extends`. `<T extends Number>` names a type you can use again in the method. `List<? extends Number>` doesn't give it a name.
