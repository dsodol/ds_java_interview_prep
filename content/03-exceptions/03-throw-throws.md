---
id: throw-throws
title: What is the difference between throw and throws?
level: easy
java: all versions
---

## Short answer

`throw` is a statement that raises an exception now. `throws` is part of a method's declaration and tells callers which exceptions it may let through.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ThrowThrows {
    static class OutOfStockException extends Exception {
        OutOfStockException(String item) { super(item + " is out of stock"); }
    }

    static void order(String item, int stock) throws OutOfStockException {
        if (item == null) throw new IllegalArgumentException("item is required");
        if (stock == 0) throw new OutOfStockException(item);
        System.out.println("Ordered " + item);
    }

    public static void main(String[] args) {
        try {
            order("tea", 3);
            order("milk", 0);
        } catch (OutOfStockException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```output
Ordered tea
milk is out of stock
```

`order` must declare `OutOfStockException` because it's checked. `IllegalArgumentException` is unchecked, so declaring it is optional. Mention it in the Javadoc instead.

**When overriding,** a method can declare fewer or more specific checked exceptions than its parent, never broader ones. Otherwise a caller who only knows the parent type could be surprised by an exception it isn't prepared for.

</details>

## Likely follow-ups

- **What happens to the code after `throw`?** It can't be reached. Writing a statement directly after `throw` is a compile error.
- **Can `main` declare `throws Exception`?** Yes. If one escapes, the JVM prints the stack trace and that thread ends.

## Common trap

Declaring `throws Exception` on everything. It tells callers nothing and forces them to catch everything.
