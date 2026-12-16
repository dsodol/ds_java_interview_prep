---
id: string-immutable
title: Why is String immutable?
level: easy
java: all versions
---

## Short answer

Once created, a `String` never changes, so it can be shared safely. That makes the string pool possible, lets the hash code be cached, makes strings thread-safe, and stops a value from changing after it has been checked.

<details>
<summary><strong>Deep dive</strong></summary>

Methods that look like they modify a string return a new one instead:

```java
public class StringImmutable {
    public static void main(String[] args) {
        String name = "ada";

        name.toUpperCase();
        System.out.println(name);

        name = name.toUpperCase();
        System.out.println(name);
    }
}
```

```output
ada
ADA
```

What immutability buys:

- **Pooling.** Identical literals can share one object, because no one can change it for everyone else.
- **Safe map keys.** If a key's content changed after it was put in a `HashMap`, its hash code would change and the entry could no longer be found. `String` also caches its hash code after the first call.
- **Thread safety.** Many threads can read the same string without locks.
- **Security.** A file name or class name can't be changed between the permission check and its use.

`String` gets there by being `final`, keeping its data in a private field, and never exposing or changing that data.

</details>

## Likely follow-ups

- **How would you write your own immutable class?** Make the class `final`, make all fields `private final`, add no setters, and copy mutable inputs and outputs. A `record` does most of this, but not the copying.
- **What's the downside?** Building text step by step creates many temporary objects. Use `StringBuilder` for that.
- **Why do some APIs take passwords as `char[]`?** An array can be wiped after use. A string stays in memory until it's garbage collected.

## Common trap

Calling `name.trim()` or `name.replace(...)` and ignoring the result. The code compiles and does nothing useful.
