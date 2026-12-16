---
id: date-arithmetic
title: What is the difference between Period and Duration?
level: easy
java: 8 and later
---

## Short answer

A `Period` counts years, months and days. A `Duration` counts seconds and nanoseconds. For the number of days between two dates, use `ChronoUnit.DAYS.between`. For dates such as "next Tuesday", there are `TemporalAdjusters`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.time.*;
import java.time.temporal.*;

public class DateArithmetic {
    public static void main(String[] args) {
        LocalDate start = LocalDate.of(2026, 1, 31), end = LocalDate.of(2026, 12, 25);
        Period p = Period.between(start, end);
        System.out.println(p + " " + p.getDays() + " " + ChronoUnit.DAYS.between(start, end));
        System.out.println(Duration.ofMinutes(135) + " " + Duration.ofMinutes(135).toHours());

        System.out.println(start.plusMonths(1) + " " + start.plusMonths(1).plusMonths(1));

        LocalDate day = LocalDate.of(2026, 12, 16);
        System.out.println(day.with(TemporalAdjusters.next(DayOfWeek.TUESDAY)));
        System.out.println(day.with(TemporalAdjusters.dayOfWeekInMonth(2, DayOfWeek.SATURDAY)));
        System.out.println(day.with(TemporalAdjusters.lastDayOfMonth()) + " " + Year.isLeap(2028));
        System.out.println(Period.between(LocalDate.of(2000, 2, 29), day).getYears());
    }
}
```

```output
P10M25D 25 328
PT2H15M 2
2026-02-28 2026-03-28
2026-12-22
2026-12-12
2026-12-31 true
26
```

- **`getDays()` is only the rest** after the months, not the total number of days.
- **Adding a month to January 31** gives February 28. Adding another gives March 28, not 31. So for monthly payments, always calculate from the first date: `start.plusMonths(n)`.
- **An age** is `Period.between(birthday, today).getYears()`.

</details>

## Likely follow-ups

- **How do you measure how long code takes?** With `System.nanoTime()` and `Duration`, not with `currentTimeMillis()`. The clock can be adjusted in between.
- **What does `Duration.between` do with two `LocalDate`s?** It throws an exception, because a date has no seconds.

## Common trap

Dividing milliseconds by `24 * 60 * 60 * 1000`. That's wrong on days when the clocks change.
