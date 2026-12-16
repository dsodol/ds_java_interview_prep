---
id: immutable-class
title: How do you write an immutable class?
level: medium
java: all versions
---

## Short answer

Make the class `final`, all fields `private final`, add no setters, and copy mutable objects when they come in and when they go out. Changes return a new object. A record does most of this, except the copying.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.Arrays;
import java.util.Date;

public class ImmutableClass {
    static final class Booking {                              // final: no subclass can break the rules
        private final String guest;
        private final Date day;                               // an old, mutable class
        private final int[] rooms;

        Booking(String guest, Date day, int[] rooms) {
            this.guest = guest;
            this.day = new Date(day.getTime());               // copy on the way in
            this.rooms = rooms.clone();
        }
        Date day()                    { return new Date(day.getTime()); }   // copy on the way out
        int[] rooms()                 { return rooms.clone(); }
        Booking withGuest(String g)   { return new Booking(g, day, rooms); }
        @Override public String toString() { return guest + " " + day.getTime() + " " + Arrays.toString(rooms); }
    }

    public static void main(String[] args) {
        Date day = new Date(0);
        int[] rooms = {1, 2};
        Booking b = new Booking("ada", day, rooms);

        day.setTime(999);
        rooms[0] = 99;
        b.day().setTime(999);
        b.rooms()[0] = 99;
        System.out.println(b);
        System.out.println(b.withGuest("bob"));
    }
}
```

```output
ada 0 [1, 2]
bob 0 [1, 2]
```

**Why `final` for the class?** Otherwise a subclass could override `day()` and return something different each time.

**What you gain:** no synchronization needed, safe as a key in a map, no surprises when you pass it on, and simple reasoning.

**What it costs:** a new object for each change. That's usually cheap. If you change something step by step, use a builder, as `String` does with `StringBuilder`.

With `LocalDate` and `List.copyOf` in place of `Date` and arrays, a record is enough.

</details>

## Likely follow-ups

- **Can reflection change a `final` field?** With `setAccessible(true)`, sometimes. For records and hidden classes it's blocked, and recent Java versions warn about it in general.
- **What are persistent data structures?** Immutable collections that share most of their structure with the previous version, so a change is cheap. The JDK has none. Libraries such as Vavr do.

## Common trap

Forgetting the copy in the getter. Private and `final` don't help if you hand out the array itself.
