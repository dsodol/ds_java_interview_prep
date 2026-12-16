---
id: stream-side-effects
title: Why should functions in a stream have no side effects?
level: medium
java: 8 and later
---

## Short answer

The stream decides how often, in what order and on which thread your functions run. Code that changes outside variables depends on those details, so it can break when the stream runs in parallel or skips a step. Let the collector build the result instead.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

public class StreamSideEffects {
    public static void main(String[] args) {
        List<String> names = List.of("ada", "bob", "ada");

        // Works, but depends on running in order and on one thread:
        Set<String> seen = new HashSet<>();
        System.out.println(names.stream().filter(seen::add).toList());

        // Says what you mean, and is always correct:
        System.out.println(names.stream().distinct().toList());

        List<String> source = new ArrayList<>(List.of("a", "b"));
        Stream<String> stream = source.stream();
        source.add("c");                       // before the terminal operation: still included
        System.out.println(stream.toList());
    }
}
```

```output
[ada, bob]
[ada, bob]
[a, b, c]
```

**Two rules from the documentation**

- *Non-interfering:* don't change the source while the stream is running. You may get a `ConcurrentModificationException`.
- *Stateless:* the result of a function shouldn't depend on something that changes during the run.

**Where side effects are fine:** in `forEach` at the end, for example to print or to send messages. That's its purpose.

</details>

## Likely follow-ups

- **How do you remove duplicates by one field, then?** Collect to a map: `toMap(User::email, u -> u, (a, b) -> a, LinkedHashMap::new).values()`.
- **What does "pure function" mean?** Its result depends only on its arguments, and it changes nothing else.

## Common trap

`stream.map(user -> { user.setActive(true); return user; })`. It changes objects that other code may be using, inside a step that looks harmless.
