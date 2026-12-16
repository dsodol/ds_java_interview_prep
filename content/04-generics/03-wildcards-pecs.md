---
id: wildcards-pecs
title: What do ? extends T and ? super T mean, and when do you use each?
level: hard
java: 5 and later
---

## Short answer

Use `? extends T` when you only read `T`s from a structure, and `? super T` when you only write `T`s to it. The rule is called PECS: *producer extends, consumer super*. If you do both, use plain `T`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class WildcardsPecs {
    static double sum(List<? extends Number> source) {
        double total = 0;
        for (Number n : source) total += n.doubleValue();
        // source.add(1);       // doesn't compile: it could be a List<Double>
        return total;
    }

    static void fill(List<? super Integer> target) {
        target.add(1);
        target.add(2);
        // Integer i = target.get(0);   // doesn't compile: only Object is certain
    }

    static <T> void copy(List<? extends T> from, List<? super T> to) {
        for (T item : from) to.add(item);
    }

    public static void main(String[] args) {
        List<Number> numbers = new ArrayList<>(List.of(0.5));
        fill(numbers);
        copy(List.of(10, 20), numbers);
        System.out.println(numbers);
        System.out.println(sum(numbers));
        System.out.println(sum(List.of(1.5, 2.5)));
    }
}
```

```output
[0.5, 1, 2, 10, 20]
33.5
4.0
```

- `List<? extends Number>` is a list of *some* type of number. Reading gives a `Number`. Adding isn't allowed, because the compiler doesn't know which type.
- `List<? super Integer>` is a list that can accept an `Integer`. Adding one is safe. Reading gives only an `Object`.

The JDK does this throughout. `Comparator<? super T>` in `List.sort` lets you sort a `List<Dog>` with a `Comparator<Animal>`.

</details>

## Likely follow-ups

- **What's the difference between `List<?>` and `List<Object>`?** Any list can be passed as `List<?>`, but you can't add to it. Only a `List<Object>` can be passed as `List<Object>`, and you can add anything.
- **Should a method return `List<? extends T>`?** Usually not. It forces the wildcard on every caller. Use wildcards in parameters.

## Common trap

Thinking `? extends Number` means "I can add any kind of number". It's the opposite: you can't add any.
