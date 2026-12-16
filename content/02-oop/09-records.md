---
id: records
title: What is a record, and is it immutable?
level: medium
java: 16 and later
---

## Short answer

A record is a short way to declare a class that just carries data. The compiler writes the constructor, accessors, `equals`, `hashCode` and `toString`. Its fields are `final`, but if one refers to a mutable object, that object can still change.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class Records {
    record Point(int x, int y) {}

    record Team(String name, List<String> members) {}

    record SafeTeam(String name, List<String> members) {
        SafeTeam {
            if (name.isBlank()) throw new IllegalArgumentException("name is blank");
            members = List.copyOf(members);
        }
    }

    public static void main(String[] args) {
        System.out.println(new Point(1, 2));
        System.out.println(new Point(1, 2).equals(new Point(1, 2)));

        List<String> people = new ArrayList<>(List.of("Ada"));
        Team team = new Team("Core", people);
        SafeTeam safe = new SafeTeam("Core", people);
        people.add("Bob");

        System.out.println(team.members());
        System.out.println(safe.members());
    }
}
```

```output
Point[x=1, y=2]
true
[Ada, Bob]
[Ada]
```

`SafeTeam` uses a *compact constructor*. It has no parameter list, and the fields are assigned automatically when it ends. It's the place for validation and defensive copies.

**What records can and can't do**

- They can implement interfaces, have static members and extra methods, and be generic.
- They can't extend a class, be extended, or have additional instance fields.
- Accessors are named `x()`, not `getX()`.

**Good uses:** DTOs, map keys, returning several values from a method, and data to match in a `switch`. Since Java 21 you can take a record apart in a pattern, such as `case Point(int x, int y)`.

</details>

## Likely follow-ups

- **Can a record be a JPA entity?** No. Entities need a constructor without arguments and fields that can be changed. Records work well for query results and DTOs.
- **What about arrays in records?** The generated `equals` compares arrays by reference, so two records with the same array content aren't equal. Use a `List` instead.
- **How is a record different from Lombok's `@Value`?** Records are part of the language and work with pattern matching. `@Value` needs a library, but leaves you with a normal class.

## Common trap

"Records are immutable" with nothing added. They're *shallowly* immutable. Mentioning `List.copyOf` in the constructor shows that you know the difference.
