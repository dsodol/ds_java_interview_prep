---
id: string-pool
title: Which strings end up in the string pool?
level: hard
java: 7 and later
---

## Short answer

String literals and compile-time constant expressions, such as `"ja" + "va"`, are in the pool. Strings built at run time aren't, unless you call `intern()`. So two strings with the same text can be equal but not be the same object.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StringPool {
    public static void main(String[] args) {
        String literal = "java";

        String folded = "ja" + "va";
        System.out.println(literal == folded);

        String part = "ja";
        String built = part + "va";
        System.out.println(literal == built);

        final String constantPart = "ja";
        String foldedAgain = constantPart + "va";
        System.out.println(literal == foldedAgain);

        System.out.println(literal == built.intern());
    }
}
```

```output
true
false
true
true
```

- `"ja" + "va"` is joined by the compiler, so the class file contains the single constant `"java"`.
- `part` is an ordinary variable, so the concatenation happens at run time and creates a new object.
- `constantPart` is `final` and initialized with a constant, which makes it a constant variable. The compiler can join it too.
- `intern()` returns the pooled string with the same content, and adds it if there isn't one yet.

**Where the pool lives:** in the main heap since Java 7. Before that it was in the much smaller permanent generation, where heavy use of `intern()` could run out of memory. Pooled strings can be garbage collected when nothing refers to them.

</details>

## Likely follow-ups

- **How many objects does `new String("java")` create?** One new object on the heap. The literal `"java"` is also a pooled string, created the first time it's needed if it isn't there already. So the usual answer is "one or two".
- **Should you call `intern()` to save memory?** Rarely. It costs a lookup each time. The G1 garbage collector can share the underlying data of equal strings with `-XX:+UseStringDeduplication`, with no code changes.

## Common trap

"All strings go into the pool." Text from files, requests or concatenation at run time doesn't.
