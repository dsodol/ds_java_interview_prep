---
id: stream-laziness
title: In what order are stream operations executed?
level: medium
java: 8 and later
---

## Short answer

One element goes through the whole pipeline before the next one starts. Nothing runs until the terminal operation asks for elements, and it stops as soon as it has enough. Only operations such as `sorted` have to see all the elements first.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.stream.Stream;

public class StreamLaziness {
    static boolean even(int n) { System.out.print("filter" + n + " "); return n % 2 == 0; }
    static int square(int n)   { System.out.print("map" + n + " "); return n * n; }

    public static void main(String[] args) {
        Stream.of(1, 2, 3, 4).filter(StreamLaziness::even).map(StreamLaziness::square);
        System.out.println("nothing yet");

        int first = Stream.of(1, 2, 3, 4).filter(StreamLaziness::even).map(StreamLaziness::square).findFirst().get();
        System.out.println("-> " + first);

        Stream.of(4, 2).filter(StreamLaziness::even).sorted().map(StreamLaziness::square).forEach(n -> System.out.print("out" + n + " "));
        System.out.println();

        System.out.println(Stream.iterate(1, n -> n * 2).limit(5).toList());
    }
}
```

```output
nothing yet
filter1 filter2 map2 -> 4
filter4 filter2 map2 out4 map4 out16 
[1, 2, 4, 8, 16]
```

- In the second line, 3 and 4 are never looked at.
- In the third line, `sorted` waits for both elements. After it, they go one by one again.
- Because of this, an endless stream works as long as something limits it.

**Put `filter` before `map` and `sorted`** when you can, so there's less work to do.

</details>

## Likely follow-ups

- **Is `peek` a good way to run code?** Only for debugging. The JVM may skip it. Since Java 9, `List.of(1, 2).stream().peek(...).count()` doesn't run it, because the count is known without going through the elements.
- **What happens with `Stream.iterate(1, n -> n + 1).sorted().limit(5)`?** It never finishes normally, because `sorted` needs all the elements of an endless stream.

## Common trap

Thinking that the whole list is filtered first and then the whole list is mapped. That's how it reads, not how it runs.
