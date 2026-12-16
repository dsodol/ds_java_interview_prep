---
id: overload-resolution
title: Which overload is called when you pass an int to methods taking long, Integer and int...?
level: hard
java: 5 and later
---

## Short answer

The `long` one. The compiler tries widening first, then boxing, and varargs last. If several methods match in the same step, it picks the most specific one, and if there isn't one, the code doesn't compile.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class OverloadResolution {
    static String f(long x)    { return "long"; }
    static String f(Integer x) { return "Integer"; }
    static String f(int... x)  { return "int..."; }

    static String g(Object o)  { return "Object"; }
    static String g(String s)  { return "String"; }

    public static void main(String[] args) {
        System.out.println(f(5));
        System.out.println(f(Integer.valueOf(5)));
        System.out.println(f());
        System.out.println(g(null));

        List<Integer> numbers = new ArrayList<>(List.of(10, 20, 30));
        numbers.remove(1);
        numbers.remove(Integer.valueOf(10));
        System.out.println(numbers);
    }
}
```

```output
long
Integer
int...
String
[30]
```

The compiler works in three steps and stops at the first one that finds a match:

1. **No boxing, no varargs.** An exact match, a wider primitive or a supertype.
2. **Boxing and unboxing** are allowed.
3. **Varargs** are allowed.

This order kept old code working when Java 5 added boxing and varargs.

- **`g(null)`** matches both methods. `String` is more specific than `Object`, so it wins. Add `g(Integer)` and the call becomes ambiguous and doesn't compile.
- **`List.remove`** has two overloads: `remove(int index)` and `remove(Object o)`. With a list of `Integer`, passing an `int` removes by position. This is a real source of bugs.

</details>

## Likely follow-ups

- **Can an `int` be passed to a method that takes `Long`?** No. Java won't widen and then box. `f(5)` with only `f(Long)` doesn't compile, so you'd write `5L`.
- **Can it be passed to a method that takes `Object`?** Yes. It's boxed to `Integer`, which is an `Object`.
- **When is the overload chosen?** At compile time, from the declared types. The object's actual type isn't considered.

## Common trap

Choosing `Integer` because it "looks closer" to `int`. Widening always comes before boxing.
