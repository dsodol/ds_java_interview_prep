---
id: reifiable-class-token
title: How do you keep type information at run time when generics are erased?
level: medium
java: 5 and later
---

## Short answer

Pass a `Class<T>` object, called a *type token*. The method can then create, check or cast values of that type. For a full type such as `List<User>`, libraries use a small subclass that records it, such as Jackson's `TypeReference`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ReifiableClassToken {
    static class Settings {
        private final Map<Class<?>, Object> values = new HashMap<>();
        <T> void put(Class<T> type, T value) { values.put(type, type.cast(value)); }
        <T> T get(Class<T> type)             { return type.cast(values.get(type)); }
    }

    static abstract class TypeRef<T> {
        Type type() { return ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
    }

    public static void main(String[] args) {
        Settings settings = new Settings();
        settings.put(String.class, "dark");
        settings.put(Integer.class, 8080);
        String theme = settings.get(String.class);
        int port = settings.get(Integer.class);
        System.out.println(theme + " " + port);

        System.out.println(new TypeRef<List<String>>() {}.type());
    }
}
```

```output
dark 8080
java.util.List<java.lang.String>
```

`Settings` can hold values of different types and still return each with the right type, without a cast in the calling code. `Class.cast` is checked at run time, so a wrong value fails right away.

`List<String>.class` doesn't exist, because there's only one `List` class. The `TypeRef` trick works because the anonymous class *declares* `TypeRef<List<String>>` as its superclass, and declarations keep their type arguments.

</details>

## Likely follow-ups

- **Where does Spring use this?** `ParameterizedTypeReference` for HTTP responses such as `List<User>`, and generic types when it decides which bean to inject.
- **What's a reifiable type?** One that is fully known at run time, such as `String`, `int[]` or `List<?>`.

## Common trap

Reading JSON into `List.class` and casting it to `List<User>`. It compiles with a warning, then fails later, because the elements are maps.
