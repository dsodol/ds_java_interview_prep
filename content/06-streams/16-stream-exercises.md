---
id: stream-exercises
title: Which small stream exercises are often asked?
level: easy
java: 8 and later
---

## Short answer

Find duplicates, count words, sort in reverse, find the second largest number, group by a property and get the top entry. With `groupingBy`, `distinct`, `sorted` and `limit`, you can solve nearly all of them.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

public class StreamExercises {
    public static void main(String[] args) {
        List<Integer> numbers = List.of(5, 3, 9, 3, 5, 7);
        Set<Integer> seen = new HashSet<>();
        System.out.println("duplicates " + numbers.stream().collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()))
                .entrySet().stream().filter(e -> e.getValue() > 1).map(Map.Entry::getKey).toList());
        System.out.println("second largest " + numbers.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElseThrow());
        System.out.println("unique squares " + numbers.stream().map(n -> n * n).distinct().toList());

        String text = "the cat and the dog and the bird";
        System.out.println("top word " + Arrays.stream(text.split(" ")).collect(Collectors.groupingBy(w -> w, Collectors.counting()))
                .entrySet().stream().max(Map.Entry.comparingByValue()).get());
        System.out.println("first single letter " + "swiss".chars().mapToObj(c -> (char) c)
                .collect(Collectors.groupingBy(c -> c, LinkedHashMap::new, Collectors.counting()))
                .entrySet().stream().filter(e -> e.getValue() == 1).findFirst().get().getKey());

        IntSummaryStatistics s = numbers.stream().mapToInt(Integer::intValue).summaryStatistics();
        System.out.println(s.getMin() + " " + s.getMax() + " " + s.getAverage());
        System.out.println("empty lines " + "a\n\nb\n\n".lines().filter(String::isBlank).count());
        System.out.println(new Random(42).ints(5, 1, 7).allMatch(n -> n >= 1 && n <= 6));
    }
}
```

```output
duplicates [3, 5]
second largest 7
unique squares [25, 9, 81, 49]
top word the=3
first single letter w
3 9 5.333333333333333
empty lines 2
true
```

**Notes on the details**

- **Second largest:** without `distinct()`, two equal maximum values give the wrong answer.
- **First single letter:** `LinkedHashMap` keeps the order. With a `HashMap`, the result would be random.
- **`chars()`** returns an `IntStream`. Without `mapToObj`, you get numbers.
- **Anagrams:** group words by their sorted letters.

After the solution, name the cost: grouping is O(n), sorting O(n log n).

</details>

## Likely follow-ups

- **How do you sort by two fields?** `sorted(comparing(Employee::team).thenComparing(Employee::salary, reverseOrder()))`.
- **How do you flatten a list of lists?** `lists.stream().flatMap(List::stream)`.

## Common trap

Forcing everything into one stream. If a simple loop is clearer, say so. Interviewers like that.
