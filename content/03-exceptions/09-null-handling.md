---
id: null-handling
title: How do you avoid NullPointerExceptions?
level: easy
java: 8 and later
---

## Short answer

Don't return `null` for collections, check required arguments at the start, use `Optional` for results that may be missing, and prefer types that can't hold `null`, such as primitives and `List.of`. Annotations such as `@Nullable` let tools check the rest.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;
import java.util.Map;
import java.util.Objects;

public class NullHandling {
    record Customer(String name, List<String> orders) {
        Customer {
            Objects.requireNonNull(name, "name is required");
            orders = orders == null ? List.of() : List.copyOf(orders);
        }
    }

    public static void main(String[] args) {
        System.out.println(new Customer("Ada", null).orders().size());

        try {
            new Customer(null, List.of());
        } catch (NullPointerException e) {
            System.out.println(e.getMessage());
        }

        Map<String, Integer> stock = Map.of("tea", 3);
        // int milk = stock.get("milk");           // would throw: unboxing null
        int milk = stock.getOrDefault("milk", 0);
        System.out.println(milk);
    }
}
```

```output
0
name is required
0
```

Places where `null` often hides:

- Unboxing: `int n = map.get(key)` when the key is missing.
- A `switch` on a `null` value.
- A chain such as `order.getCustomer().getAddress().getCity()`.
- `List.of(...)` and `Map.of(...)`, which reject `null`. Even `List.of("a").contains(null)` throws.

</details>

## Likely follow-ups

- **What are the JSpecify annotations?** A shared standard for `@Nullable` and `@NonNull`, used by Spring Framework 7 and checked by tools and IDEs.
- **Will Java get null-safe types?** It's being explored as part of Project Valhalla, but it isn't in the language yet.

## Common trap

Adding `if (x != null)` everywhere. That hides the question of why it can be `null`. Decide at the boundary, then rely on it inside.
