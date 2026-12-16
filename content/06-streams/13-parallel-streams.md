---
id: parallel-streams
title: When does a parallel stream make things faster?
level: hard
java: 8 and later
---

## Short answer

With a lot of data, real CPU work per element, a source that splits well, such as an array or `ArrayList`, and no shared state. For small lists or calls that wait for a network or database, it's often slower and can block other parts of the program.

<details>
<summary><strong>Deep dive</strong></summary>

**How it works:** the source is split into parts, which run in the *common pool*. It normally has one thread fewer than the number of CPU cores, and the calling thread helps. All parallel streams in the JVM share this pool.

| Splits well | Splits badly |
|---|---|
| `ArrayList`, arrays, `IntStream.range` | `LinkedList`, `Stream.iterate`, reading lines from a file |

**What goes wrong**

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

public class ParallelStreams {
    public static void main(String[] args) {
        List<Integer> broken = new ArrayList<>();
        boolean lost = false;
        for (int attempt = 0; attempt < 200 && !lost; attempt++) {
            broken.clear();
            try {
                IntStream.range(0, 20_000).parallel().forEach(broken::add);
                lost = broken.size() != 20_000;
            } catch (ArrayIndexOutOfBoundsException e) {
                lost = true;
            }
        }
        System.out.println(lost || Runtime.getRuntime().availableProcessors() == 1);

        List<Integer> correct = IntStream.range(0, 20_000).parallel().boxed().toList();
        System.out.println(correct.size() + " " + correct.get(19_999));
    }
}
```

```output
true
20000 19999
```

Adding to a shared `ArrayList` loses elements or fails. `toList()` gives each part its own container and joins them in the right order.

**Blocking is the hidden danger.** If your lambda calls a slow service, it occupies the common pool, and every other parallel stream in the application waits too. Use an executor or virtual threads for that.

</details>

## Likely follow-ups

- **Does a parallel stream keep the order?** `toList()` and `forEachOrdered` do. `forEach` doesn't.
- **How do you decide whether it's worth it?** Measure with JMH, the benchmark tool from the OpenJDK project. As a rough guide, the number of elements times the work per element should be large.

## Common trap

Adding `.parallel()` as a quick fix in a web application. The server already handles many requests in parallel, so the cores are busy anyway.
