---
id: comparator-equals
title: What goes wrong if compareTo is inconsistent with equals?
level: hard
java: all versions
---

## Short answer

Sorted collections decide with `compareTo`, hash collections with `equals`. If the two disagree, the same elements give different results: a `TreeSet` drops elements that a `HashSet` keeps. `BigDecimal` in the JDK is an example.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class ComparatorEquals {
    record Person(String name, int age) {}

    public static void main(String[] args) {
        List<BigDecimal> prices = List.of(new BigDecimal("1.0"), new BigDecimal("1.00"));
        System.out.println(new HashSet<>(prices).size() + " " + new TreeSet<>(prices).size());

        Set<Person> byAge = new TreeSet<>(Comparator.comparingInt(Person::age));
        byAge.add(new Person("Ada", 36));
        byAge.add(new Person("Bob", 36));
        System.out.println(byAge);

        Integer[] numbers = {Integer.MIN_VALUE, 1};
        Arrays.sort(numbers, (a, b) -> a - b);
        System.out.println(Arrays.toString(numbers));
    }
}
```

```output
2 1
[Person[name=Ada, age=36]]
[1, -2147483648]
```

- **Bob is lost.** For the set, two people of the same age are the same element. Add a tiebreaker: `.thenComparing(Person::name)`.
- **The last line is sorted wrongly.** `1 - Integer.MIN_VALUE` overflows to a negative number. Use `Integer.compare(a, b)`.

**The rules for a comparator:** swapping the arguments flips the sign, the order is transitive, and equal elements compare the same way to everything else. If you break them, sorting may fail with `Comparison method violates its general contract!`. It may also just give a wrong order.

</details>

## Likely follow-ups

- **How can a comparator break the rules by accident?** By comparing with random values, by using data that changes during the sort, or by handling `null` or `NaN` in only one of the arguments.
- **Is being inconsistent with `equals` forbidden?** No, only strongly discouraged. It should be documented, as it is for `BigDecimal`.

## Common trap

Using a `TreeSet` with a comparator on one field to "sort a list". It also removes everything with the same value.
