---
id: stream-vs-loop
title: When is a loop better than a stream?
level: easy
java: 8 and later
---

## Short answer

Use a stream for a clear chain of filtering, mapping and collecting. Use a loop when you need to change several variables, stop in the middle, handle checked exceptions or work with indexes. Speed is rarely the reason.

<details>
<summary><strong>Deep dive</strong></summary>

**A stream reads better** when each step has a name:

```java
import java.util.List;

public class StreamVsLoop {
    record Employee(String name, String team, int salary) {}

    public static void main(String[] args) {
        List<Employee> staff = List.of(new Employee("Ada", "dev", 90), new Employee("Bob", "ops", 70), new Employee("Cy", "dev", 80));

        System.out.println(staff.stream()
                .filter(e -> e.team().equals("dev"))
                .mapToInt(Employee::salary)
                .average().orElse(0));

        // A loop is simpler when two results come out of one pass.
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;
        for (Employee e : staff) {
            min = Math.min(min, e.salary());
            max = Math.max(max, e.salary());
        }
        System.out.println(min + " " + max);
    }
}
```

```output
85.0
70 90
```

**About speed:** for small collections a stream costs a little more to set up. For large ones the difference is usually small. If the pipeline boxes values, as `Stream<Integer>` does, that costs more than the stream itself.

**About debugging:** stack traces are longer, and stepping through is harder. `peek` helps for a quick look, and IntelliJ IDEA can show what each step of a stream does.

</details>

## Likely follow-ups

- **Can you `break` out of a `forEach`?** No. `return` in the lambda only ends that one call. Use `takeWhile`, `anyMatch`, `findFirst` or a loop.
- **How do you get the index in a stream?** With `IntStream.range(0, list.size())`. If you need it often, use a loop.

## Common trap

Saying that streams are always faster, or always slower. Say that you choose by readability and measure if it matters.
