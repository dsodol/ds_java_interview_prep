---
id: annotations
title: How do you create your own annotation?
level: medium
java: 5 and later
---

## Short answer

Declare it with `@interface`. `@Retention` says how long it's kept, and `@Target` where it's allowed. An annotation only stores information. Something else has to read it: the compiler, a build tool, or your code through reflection.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.annotation.*;
import java.lang.reflect.Field;

public class Annotations {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.FIELD)
    @Repeatable(Rules.class)
    @interface Rule {
        int max() default 10;
        String message();
    }
    @Retention(RetentionPolicy.RUNTIME) @Target(ElementType.FIELD)
    @interface Rules { Rule[] value(); }

    static class User {
        @Rule(message = "name is long")
        @Rule(max = 20, message = "name is too long")
        String name;
        User(String name) { this.name = name; }
    }

    static void check(Object o) throws IllegalAccessException {
        for (Field f : o.getClass().getDeclaredFields())
            for (Rule r : f.getAnnotationsByType(Rule.class))
                if (f.get(o).toString().length() > r.max()) System.out.println(r.message());
    }

    public static void main(String[] args) throws IllegalAccessException {
        check(new User("a".repeat(15)));
        check(new User("Ada"));
    }
}
```

```output
name is long
```

| Meta-annotation | Says |
|---|---|
| `@Retention` | `SOURCE`, `CLASS` (the default) or `RUNTIME` |
| `@Target` | Class, method, field, parameter and so on |
| `@Inherited` | Subclasses have it too |
| `@Repeatable` | It can be used several times at one place |
| `@Documented` | It appears in the Javadoc |

**Allowed types for the values:** primitives, `String`, `Class`, enums, other annotations, and arrays of these. No `null`, and nothing that's calculated at run time.

**Annotations from the JDK:** `@Override`, `@Deprecated`, `@SuppressWarnings`, `@FunctionalInterface`, `@SafeVarargs`.

**Annotation or marker interface?** A *marker interface* has no methods, such as `Serializable` or `RandomAccess`. It creates a type, so the compiler can check it in parameters. An annotation can hold values and be used in more places.

</details>

## Likely follow-ups

- **Can annotations extend each other?** No. But one can carry others, as `@RestController` carries `@Controller`. Spring evaluates this, not the JDK.
- **What is an annotation processor?** A program that runs during compilation and can create code. MapStruct and Lombok work this way.

## Common trap

Forgetting `@Retention(RUNTIME)`. The annotation is then invisible to reflection, without any error.
