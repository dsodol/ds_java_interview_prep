---
id: type-erasure
title: What is type erasure?
level: medium
java: 5 and later
---

## Short answer

The compiler uses generic types to check your code, then removes them. At run time a `List<String>` and a `List<Integer>` are the same class. That's why you can't write `new T()` or `x instanceof List<String>` for an unknown `x`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class TypeErasure {
    public static void main(String[] args) throws Exception {
        List<String> strings = new ArrayList<>();
        List<Integer> numbers = new ArrayList<>();
        System.out.println(strings.getClass() == numbers.getClass());

        // Reflection skips the compiler's checks:
        List.class.getMethod("add", Object.class).invoke(strings, 42);
        System.out.println(strings.size());
        try {
            String s = strings.get(0);
        } catch (ClassCastException e) {
            System.out.println("the hidden cast failed");
        }
    }
}
```

```output
true
1
the hidden cast failed
```

`T` becomes its first bound, or `Object` if it has none, and the compiler adds casts where values come out. `String s = strings.get(0)` really compiles to `(String) strings.get(0)`.

**What you can't do because of this**

- Create a `new T()` or `new T[10]`.
- Overload `print(List<String>)` and `print(List<Integer>)`, because both become `print(List)`.
- Use primitives as type arguments, so it's `List<Integer>`, not `List<int>`.

**Why Java works this way:** code compiled before generics had to keep running alongside new code, without a second set of collection classes.

</details>

## Likely follow-ups

- **How can a method create a `T`?** Pass in a `Supplier<T>` such as `User::new`, or a `Class<T>`.
- **Is all generic information gone?** No. Declarations of fields, methods and superclasses keep theirs in the class file. Jackson's `TypeReference<List<User>>() {}` uses this: it creates a subclass whose superclass declaration still names the full type.

## Common trap

"You can never use `instanceof` with generics." `x instanceof List<?>` is fine, and so is a parameterized type if the compiler can prove that it's safe.
