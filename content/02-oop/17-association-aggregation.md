---
id: association-aggregation
title: What is the difference between association, aggregation and composition?
level: easy
java: all versions
---

## Short answer

Association: two objects know each other. Aggregation: a whole has parts that can also exist without it, like a team and its players. Composition: the parts belong to the whole and disappear with it, like a house and its rooms.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class AssociationAggregation {
    record Player(String name) {}

    static class Team {                                        // aggregation
        private final List<Player> players;
        Team(List<Player> players) { this.players = players; } // the players come from outside
    }

    static class House {                                       // composition
        private final List<Room> rooms = new ArrayList<>();
        void addRoom(String name) { rooms.add(new Room(name)); }  // the house creates its rooms
        private record Room(String name) {}
    }

    public static void main(String[] args) {
        Player ada = new Player("Ada");
        Team team = new Team(List.of(ada));
        team = null;                                           // the team is gone
        System.out.println(ada.name() + " still plays");

        House house = new House();
        house.addRoom("kitchen");
        System.out.println(house.rooms.size());
    }
}
```

```output
Ada still plays
1
```

| Relationship | In words | In a database with JPA |
|---|---|---|
| Inheritance | *is a* | Inheritance mapping |
| Association | *knows* | `@ManyToOne` |
| Aggregation | *has*, shared | No cascading delete |
| Composition | *owns* | `cascade = ALL, orphanRemoval = true` |

Java has no keywords for these. The difference is in who creates the parts, and whether anyone else can get at them.

</details>

## Likely follow-ups

- **How do you recognize composition in code?** The part is created inside, isn't given out, and is often a private class.
- **What does *delegation* mean?** An object passes a task on to a part it has, instead of inheriting the method.

## Common trap

Spending a long time on UML diamonds. An example with the question "who owns whom?" is enough.
