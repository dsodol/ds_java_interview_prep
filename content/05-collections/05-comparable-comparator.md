---
id: comparable-comparator
title: What is the difference between Comparable and Comparator?
level: easy
java: 8 and later
---

## Short answer

`Comparable` is implemented by the class itself and defines its one natural order. A `Comparator` is a separate object, so you can have as many orders as you like and sort classes you can't change.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class ComparableComparator {
    record Person(String name, int age) implements Comparable<Person> {
        public int compareTo(Person other) { return name.compareTo(other.name); }
    }

    public static void main(String[] args) {
        List<Person> people = new ArrayList<>(List.of(new Person("Bob", 30), new Person("Ada", 36), new Person("Cy", 30)));

        people.sort(null);       // natural order
        System.out.println(people.stream().map(Person::name).toList());

        people.sort(Comparator.comparingInt(Person::age).thenComparing(Person::name, Comparator.reverseOrder()));
        System.out.println(people.stream().map(Person::name).toList());
    }
}
```

```output
[Ada, Bob, Cy]
[Cy, Bob, Ada]
```

`compare(a, b)` returns a negative number if `a` comes first, a positive one if `b` does, and 0 if they're equal in this order.

Useful pieces: `comparing`, `thenComparing`, `reversed`, and `Comparator.nullsFirst(...)` or `nullsLast(...)` for values that may be `null`.

</details>

## Likely follow-ups

- **Is `List.sort` stable?** Yes. Elements that compare as equal keep their order, so you can sort by one field and then by another.
- **Which algorithm does it use?** A merge sort variant called TimSort, O(n log n), which is fast on data that's already partly sorted. Arrays of primitives use a quicksort variant, where stability doesn't matter.

## Common trap

Writing `return a.age - b.age`. It can overflow and give the wrong order. Use `Integer.compare(a.age, b.age)`.
