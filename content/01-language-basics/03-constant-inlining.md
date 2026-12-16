---
id: constant-inlining
title: Does reading a static final field always initialize its class?
level: hard
java: all versions
---

## Short answer

No. If the field is a compile-time constant, such as `static final int MAX = 42`, the compiler copies the value into the code that uses it, so the class isn't initialized. Any other static field, including `static final Integer`, does trigger initialization.

<details>
<summary><strong>Deep dive</strong></summary>

A *constant variable* is a `final` variable of primitive type or `String`, initialized with a constant expression. Uses of it are replaced with the value when the code is compiled.

```java
public class ConstantInlining {
    static class Config {
        static { System.out.println("Config initialized"); }

        static final int INLINED = 42;
        static final Integer BOXED = 42;
    }

    public static void main(String[] args) {
        System.out.println(Config.INLINED);
        System.out.println("---");
        System.out.println(Config.BOXED);
    }
}
```

```output
42
---
Config initialized
42
```

`BOXED` isn't a constant variable, because `Integer` is neither a primitive nor a `String`. Its value comes from a call to `Integer.valueOf`, which runs during class initialization.

**Why it matters in real projects:** suppose a library changes `public static final int TIMEOUT = 30` to `60`, and you replace only the library's JAR. Your code still uses `30` until you recompile it, because the old value was copied into your class files.

</details>

## Likely follow-ups

- **What does trigger class initialization?** Creating an instance, calling a static method, assigning a static field, or reading a static field that isn't a constant variable. Initializing a subclass also initializes its superclass.
- **How do you stop a constant from being inlined?** Expose it through a static method, or initialize it with something that isn't a constant expression.

## Common trap

"`static final` means constant, so the compiler always inlines it." Only primitives and strings initialized with a constant expression are inlined.
