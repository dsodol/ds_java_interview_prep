---
id: integer-cache
title: Why can == be true for one pair of equal Integers and false for another?
level: medium
java: 5 and later
---

## Short answer

`==` on two `Integer` objects compares references, not numbers. Autoboxing reuses cached objects for values from -128 to 127, so small equal values are usually the same object and larger ones usually aren't. Use `equals()`.

<details>
<summary><strong>Deep dive</strong></summary>

`Integer a = 127;` compiles to `Integer a = Integer.valueOf(127);`. That method returns a shared object for values in the cache and can create a new one otherwise.

```java
public class IntegerCache {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;

        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
        System.out.println(c == 128);
    }
}
```

```output
true
false
true
true
```

The last line is `true` because one side is a primitive `int`. Java unboxes `c` and compares numbers.

- The language specification requires sharing for boxed constants from -128 to 127. The upper limit of the `Integer` cache can be raised with `-XX:AutoBoxCacheMax`, so code that depends on `128` being *different* is wrong too.
- `Byte`, `Short`, `Long` and `Character` (0 to 127) have similar caches. `Float` and `Double` don't.

</details>

## Likely follow-ups

- **What happens if you unbox `null`?** A `NullPointerException`. It often hides in code such as `int n = map.get(key);`.
- **Why prefer `Integer.valueOf(5)` over `new Integer(5)`?** It can reuse cached objects. The constructor has been deprecated since Java 9 and is marked for removal.

## Common trap

"`==` works for small numbers, so it's fine here." Tests written with small values pass, then the code fails in production once an ID goes past 127.
