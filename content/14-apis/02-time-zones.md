---
id: time-zones
title: How do you handle time zones correctly?
level: medium
java: 8 and later
---

## Short answer

Store and calculate points in time as `Instant` in UTC, and convert to the user's zone only for display. For future appointments, store the local time *and* the zone, because the rules can change. A zone such as `Europe/Berlin` isn't the same as an offset such as `+01:00`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.*;

public class TimeZones {
    public static void main(String[] args) {
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        Instant now = Instant.parse("2026-07-01T10:00:00Z");
        System.out.println(now.atZone(berlin) + " / " + now.atZone(ZoneId.of("America/Vancouver")).toLocalTime());

        // In the night of March 29, 2026, clocks jump from 02:00 to 03:00.
        ZonedDateTime gap = ZonedDateTime.of(2026, 3, 29, 2, 30, 0, 0, berlin);
        System.out.println(gap.toLocalTime() + " " + gap.getOffset());

        ZonedDateTime before = ZonedDateTime.of(2026, 3, 28, 12, 0, 0, 0, berlin);
        System.out.println(before.plusDays(1).toLocalTime() + " " + before.plusHours(24).toLocalTime());
        System.out.println(Duration.between(before, before.plusDays(1)).toHours() + " hours");
    }
}
```

```output
2026-07-01T12:00+02:00[Europe/Berlin] / 03:00
03:30 +02:00
12:00 13:00
23 hours
```

| Question | Type |
|---|---|
| When did it happen? | `Instant` |
| When is the meeting in Berlin? | `LocalDateTime` plus zone, or `ZonedDateTime` |
| Someone's birthday | `LocalDate`, with no zone |
| Opening hours | `LocalTime` |

**A day isn't always 24 hours.** "The same time tomorrow" is `plusDays(1)`. "In 24 hours" is `plusHours(24)`.

**On servers,** set the JVM to UTC (`-Duser.timezone=UTC`), and give the zone explicitly where it matters.

</details>

## Likely follow-ups

- **Why not store future appointments in UTC?** If a country changes its rules, the meeting is suddenly an hour off.
- **What happens when clocks go back?** One hour exists twice. `ZonedDateTime` takes the earlier offset, unless you call `withLaterOffsetAtOverlap()`.

## Common trap

Calling `LocalDateTime.now()` on two servers and comparing the results. Without a zone, the value has no meaning anywhere else.
