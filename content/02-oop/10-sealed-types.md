---
id: sealed-types
title: What problem do sealed classes and interfaces solve?
level: medium
java: 17 and later, pattern switch from 21
---

## Short answer

A sealed type lists exactly which types may extend or implement it. Readers and the compiler then know every possible case, so a `switch` over the type can be checked for completeness without a `default`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class SealedTypes {
    sealed interface Result permits Success, Failure {}
    record Success(String value) implements Result {}
    record Failure(int code, String reason) implements Result {}

    static String show(Result result) {
        return switch (result) {
            case Success(String value) -> "OK: " + value;
            case Failure(int code, String reason) when code >= 500 -> "Try again later: " + reason;
            case Failure(int code, String reason) -> "Error " + code + ": " + reason;
        };
    }

    public static void main(String[] args) {
        System.out.println(show(new Success("saved")));
        System.out.println(show(new Failure(404, "not found")));
        System.out.println(show(new Failure(503, "busy")));
    }
}
```

```output
OK: saved
Error 404: not found
Try again later: busy
```

If someone adds `Pending` to `Result`, `show` stops compiling until it handles the new case. With an ordinary interface, you'd need a `default` and might only notice in production.

**The rules**

- Each permitted class must be `final`, `sealed` or `non-sealed`. Records are already `final`.
- `non-sealed` opens that branch up again, so anyone can extend it.
- Permitted types must be in the same module, or the same package if you don't use modules.
- If all the types are in one source file, you can leave out `permits`.

</details>

## Likely follow-ups

- **How is this different from an enum?** An enum has a fixed set of *objects*. A sealed type has a fixed set of *types*, and each can carry different data and have many instances.
- **How is it different from a `final` class?** `final` allows no subclasses at all. `sealed` allows the ones you name.
- **When should you use ordinary polymorphism instead?** When new types are added often but the operations rarely change. Sealed types with `switch` suit the opposite case: a fixed set of types and a growing number of operations.

## Common trap

Sealing an interface that other teams are meant to implement, such as a plugin API. They won't be able to.
