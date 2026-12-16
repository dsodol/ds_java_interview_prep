---
id: reflection
title: What is reflection, and what are its downsides?
level: medium
java: 9 and later
---

## Short answer

Reflection lets code inspect classes at run time, create objects and call methods it doesn't know at compile time. Frameworks such as Spring, Hibernate and JUnit depend on it. The price is lost compiler checks, slower code and trouble with modules and native images.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

public class Reflection {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Check { String value(); }

    public static class MathChecks {
        @Check("adds")    public void add()  { if (1 + 1 != 2) throw new AssertionError(); }
        @Check("divides") public void divide() { if (7 / 2 != 4) throw new AssertionError("7 / 2 is " + 7 / 2); }
        public void helper() {}
    }

    public static void main(String[] args) throws Exception {
        Object target = MathChecks.class.getDeclaredConstructor().newInstance();
        Method[] methods = MathChecks.class.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));
        for (Method m : methods) {
            Check check = m.getAnnotation(Check.class);
            if (check == null) continue;
            try {
                m.invoke(target);
                System.out.println("ok " + check.value());
            } catch (java.lang.reflect.InvocationTargetException e) {
                System.out.println("FAILED " + check.value() + ": " + e.getCause().getMessage());
            }
        }
    }
}
```

```output
ok adds
FAILED divides: 7 / 2 is 3
```

This is a tiny version of JUnit. An annotation does nothing by itself. Some other code has to look for it and act on it.

**Retention decides how long an annotation lives:** `SOURCE` only for the compiler, as with `@Override`, `CLASS` in the class file, or `RUNTIME` for reflection. If you forget `RUNTIME`, `getAnnotation` returns `null`.

**Downsides:** mistakes show up only at run time, refactoring tools miss names in strings, and calls are slower than direct ones, although much less so in current versions.

</details>

## Likely follow-ups

- **What can frameworks do instead?** Generate code at build time with annotation processors, as MapStruct, Dagger, Micronaut and Quarkus do. That starts faster and works well with native images.
- **Can you reach private members?** Yes, with `setAccessible(true)`, unless the module system forbids it.

## Common trap

Forgetting that an exception thrown by the called method is wrapped in an `InvocationTargetException`. The real one is in `getCause()`.
