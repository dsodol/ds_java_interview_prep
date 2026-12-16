---
id: optional
title: When should you use Optional?
level: medium
java: 8 and later
---

## Short answer

As a return type, when "no result" is a normal outcome the caller must think about. Don't use it for fields, method parameters or collections, and avoid calling `get()` without checking.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.Map;
import java.util.Optional;

public class OptionalDemo {
    record User(String name, String email) {}
    static final Map<Integer, User> USERS = Map.of(1, new User("Ada", "ada@example.com"), 2, new User("Bob", null));

    static Optional<User> find(int id) { return Optional.ofNullable(USERS.get(id)); }

    static String slowDefault() { System.out.println("(computing default)"); return "none"; }

    public static void main(String[] args) {
        System.out.println(find(1).map(User::email).orElse("none"));
        System.out.println(find(2).map(User::email).orElse("none"));

        System.out.println(find(1).map(User::email).orElse(slowDefault()));
        System.out.println(find(1).map(User::email).orElseGet(() -> slowDefault()));
    }
}
```

```output
ada@example.com
none
(computing default)
ada@example.com
ada@example.com
```

- **`map`** turns into an empty `Optional` if the function returns `null`, so a missing email is handled too.
- **`orElse(x)`** always evaluates `x`. **`orElseGet(...)`** does so only when needed. This matters if the default is expensive or has side effects.
- **`orElseThrow()`** says clearly that a value is expected.

**Where not to use it:** return an empty list instead of `Optional<List<T>>`. As a parameter, it makes callers wrap their values, and an overload is simpler. As a field, it adds an object and isn't `Serializable`.

</details>

## Likely follow-ups

- **What's the difference between `map` and `flatMap`?** Use `flatMap` when the function already returns an `Optional`. With `map` you'd get an `Optional<Optional<T>>`.
- **What does `Optional.of(null)` do?** It throws a `NullPointerException`. Use `ofNullable` when the value may be missing.

## Common trap

`if (opt.isPresent()) return opt.get();` is a `null` check with extra steps. Use `map`, `orElse` or `ifPresent`.
