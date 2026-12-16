---
id: intervals-exercises
title: Merge overlapping intervals, and find out how many rooms or platforms you need
level: medium
java: all versions
---

## Short answer

To merge, sort by start. If the next interval begins before the current one ends, extend it, otherwise start a new one. For the number of rooms, sort all starts and ends separately and go through them in time: plus one at a start, minus one at an end. Both take O(n log n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class IntervalsExercises {
    record Interval(int start, int end) {}

    static List<Interval> merge(List<Interval> input) {
        List<Interval> sorted = input.stream().sorted(Comparator.comparingInt(Interval::start)).toList();
        List<Interval> result = new ArrayList<>();
        for (Interval next : sorted) {
            Interval last = result.isEmpty() ? null : result.getLast();
            if (last != null && next.start() <= last.end())
                result.set(result.size() - 1, new Interval(last.start(), Math.max(last.end(), next.end())));
            else result.add(next);
        }
        return result;
    }
    static int platforms(int[] arrivals, int[] departures) {
        Arrays.sort(arrivals); Arrays.sort(departures);
        int here = 0, most = 0;
        for (int a = 0, d = 0; a < arrivals.length; ) {
            if (arrivals[a] <= departures[d]) { most = Math.max(most, ++here); a++; }
            else { here--; d++; }
        }
        return most;
    }
    static long smallestImpossibleSum(int[] a) {               // which total can't be made from some of the numbers?
        Arrays.sort(a);
        long reachable = 0;                                     // everything up to here is possible
        for (int n : a) { if (n > reachable + 1) break; reachable += n; }
        return reachable + 1;
    }

    public static void main(String[] args) {
        System.out.println(merge(List.of(new Interval(8, 10), new Interval(1, 3), new Interval(2, 6), new Interval(9, 9))));
        System.out.println(platforms(new int[] {900, 940, 950, 1100, 1500, 1800}, new int[] {910, 1200, 1120, 1130, 1900, 2000}));
        System.out.println(smallestImpossibleSum(new int[] {1, 2, 3, 8}));
    }
}
```

```output
[Interval[start=1, end=6], Interval[start=8, end=10]]
3
7
```

**Why `Math.max` when merging?** The next interval can lie completely inside the current one, like 9–9 in 8–10.

**Why may you sort starts and ends separately?** For the number of trains in the station, it doesn't matter *which* one leaves, only *that* one leaves.

**The idea of the last task:** if all sums up to 6 are possible and the next number is 8, nobody can make 7. If it were 7 or less, everything up to 6 + 7 would be possible.

**All three are *greedy*:** sort, go through once, and always make the best decision for the moment. That isn't right for every problem, so explain why it works here.

</details>

## Likely follow-ups

- **How do you find a free time for a meeting of several people?** Merge all their appointments, and look at the gaps.
- **Does a train that arrives exactly when another leaves need its own platform?** Ask. Here it does, because of `<=`.

## Common trap

Comparing only neighbors without sorting first.
