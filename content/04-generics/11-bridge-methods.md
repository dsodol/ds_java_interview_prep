---
id: bridge-methods
title: What are bridge methods?
level: hard
java: 5 and later
---

## Short answer

Extra methods the compiler adds so that overriding still works after type erasure. If a class implements `Comparable<User>`, it gets a hidden `compareTo(Object)` that casts and calls your `compareTo(User)`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

public class BridgeMethods {
    record User(String name) implements Comparable<User> {
        public int compareTo(User other) { return name.compareTo(other.name); }
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        Arrays.stream(User.class.getDeclaredMethods())
                .filter(m -> m.getName().equals("compareTo"))
                .sorted(Comparator.comparing(Method::isBridge))
                .forEach(m -> System.out.println(m.getParameterTypes()[0].getSimpleName() + " bridge=" + m.isBridge()));

        Comparable raw = new User("ada");
        try {
            raw.compareTo("text");
        } catch (ClassCastException e) {
            System.out.println("the bridge method's cast failed");
        }
    }
}
```

```output
User bridge=false
Object bridge=true
the bridge method's cast failed
```

After erasure, the interface has only `compareTo(Object)`. Your method takes a `User`, which is a different signature, so it wouldn't override anything. The bridge closes that gap.

**They also appear with covariant return types.** If a subclass returns `Dog` where the parent returns `Animal`, the JVM sees two different methods, and again a bridge connects them.

**Where you notice them:** in stack traces with the same method twice, in reflection, where `getDeclaredMethods()` returns more than you wrote, and when you look for annotations.

</details>

## Likely follow-ups

- **What does "name clash: same erasure" mean?** Two methods would be identical after erasure, for example `f(List<String>)` and `f(List<Integer>)`. The compiler rejects that.
- **Do bridge methods cost anything?** Hardly. The JIT compiler inlines them.

## Common trap

Processing the result of `getDeclaredMethods()` without checking `isBridge()`. You then handle the same method twice.
