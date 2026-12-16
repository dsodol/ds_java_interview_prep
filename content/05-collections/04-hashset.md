---
id: hashset
title: How does HashSet make sure there are no duplicates?
level: easy
java: all versions
---

## Short answer

It's built on a `HashMap`, with your elements as the keys. `add` uses `hashCode()` to find the bucket and `equals()` to check for the same element. If one is there, the set doesn't change and `add` returns `false`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class HashSetDemo {
    record Email(String value) {}

    public static void main(String[] args) {
        Set<Email> seen = new HashSet<>();
        for (String s : List.of("a@x.com", "b@x.com", "a@x.com")) {
            if (!seen.add(new Email(s))) System.out.println("duplicate: " + s);
        }
        System.out.println(seen.size());

        Set<Integer> a = new HashSet<>(Set.of(1, 2, 3)), b = Set.of(2, 3, 4);
        a.retainAll(b);
        System.out.println(a);
    }
}
```

```output
duplicate: a@x.com
2
[2, 3]
```

Using the result of `add` avoids a separate `contains` call.

`Email` works because a record has `equals` and `hashCode`. An ordinary class without them would count every object as different.

For set operations, `addAll` gives the union, `retainAll` the intersection and `removeAll` the difference. All three change the set they're called on.

</details>

## Likely follow-ups

- **How do you remove duplicates from a list but keep the order?** `new ArrayList<>(new LinkedHashSet<>(list))`, or `list.stream().distinct().toList()`.
- **What happens with `Set.of(1, 1)`?** It throws an `IllegalArgumentException`, because a literal with duplicates is most likely a mistake.

## Common trap

Saying that the set replaces the old element with the new one. It keeps the old one.
