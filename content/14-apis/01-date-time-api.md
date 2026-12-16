---
id: date-time-api
title: Which date and time classes should you use?
level: easy
java: 8 and later
---

## Short answer

The ones in `java.time`: `LocalDate` for a date, `LocalTime` for a time, `LocalDateTime` for both without a zone, `ZonedDateTime` with a zone, and `Instant` for a point in time. They're immutable and thread-safe, unlike the old `Date`, `Calendar` and `SimpleDateFormat`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public class DateTimeApi {
    public static void main(String[] args) {
        LocalDate day = LocalDate.of(2026, 2, 27);
        day.plusDays(1);                                        // result ignored: nothing changes
        LocalDate later = day.plusDays(2);
        System.out.println(day + " " + later + " " + later.getDayOfWeek());

        DateTimeFormatter f = DateTimeFormatter.ofPattern("d MMMM uuuu", Locale.ENGLISH);
        System.out.println(later.format(f) + " | " + LocalDate.parse("3 May 2026", f));

        System.out.println(LocalDateTime.of(2026, 5, 3, 14, 30));
        System.out.println(Instant.ofEpochSecond(0));           // the epoch
        try {
            LocalDate.of(2026, 2, 30);
        } catch (DateTimeException e) {
            System.out.println("February has no 30th");
        }
    }
}
```

```output
2026-02-27 2026-03-01 SUNDAY
1 March 2026 | 2026-05-03
2026-05-03T14:30
1970-01-01T00:00:00Z
February has no 30th
```

**What was wrong with the old ones?** `Date` can be changed and is really a point in time, not a date. Months in `Calendar` start at 0. `SimpleDateFormat` gives wrong results when threads share it. `DateTimeFormatter` can be shared.

**`java.util.Date` or `java.sql.Date`?** The second holds only a date and was made for JDBC. Today, JDBC works directly with `LocalDate`: `rs.getObject("day", LocalDate.class)`.

**The *epoch*** is January 1, 1970, 00:00 UTC. Computers count time from there.

</details>

## Likely follow-ups

- **How do you convert old objects?** `date.toInstant()` and `Date.from(instant)`.
- **What should an API return?** ISO 8601 text such as `2026-05-03T12:30:00Z`.

## Common trap

Using `YYYY` in a pattern. It's the year of the *week* and is wrong around New Year. Use `uuuu` or `yyyy`.
