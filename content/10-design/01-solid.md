---
id: solid
title: What are the SOLID principles?
level: easy
java: all versions
---

## Short answer

Five guidelines for code that's easy to change. Single responsibility: one reason to change. Open/closed: add behavior without editing old code. Liskov: a subtype works wherever its parent does. Interface segregation: small interfaces. Dependency inversion: depend on abstractions.

<details>
<summary><strong>Deep dive</strong></summary>

| Principle | A sign that it's broken | What helps |
|---|---|---|
| **S**ingle responsibility | `OrderService` also formats PDFs and sends mail | Split by reason for change |
| **O**pen/closed | Each new payment type means editing the same `switch` | An interface with one class per type |
| **L**iskov substitution | A subclass throws `UnsupportedOperationException` | Rethink the hierarchy |
| **I**nterface segregation | Classes implement methods they don't need | Several small interfaces |
| **D**ependency inversion | Business code creates a `MySqlConnection` | Pass in an interface |

```java
import java.util.List;

public class Solid {
    interface ShippingRule {                     // open for new rules
        boolean applies(int weight);
        int price(int weight);
    }
    record Letter() implements ShippingRule {
        public boolean applies(int w) { return w <= 1; }
        public int price(int w)       { return 2; }
    }
    record Parcel() implements ShippingRule {
        public boolean applies(int w) { return w > 1; }
        public int price(int w)       { return 5 + w; }
    }

    record Shipping(List<ShippingRule> rules) {   // depends on the interface only
        int price(int weight) {
            return rules.stream().filter(r -> r.applies(weight)).findFirst().orElseThrow().price(weight);
        }
    }

    public static void main(String[] args) {
        Shipping shipping = new Shipping(List.of(new Letter(), new Parcel()));
        System.out.println(shipping.price(1) + " " + shipping.price(10));
    }
}
```

```output
2 15
```

A new rule is a new class. `Shipping` doesn't change.

</details>

## Likely follow-ups

- **What's the standard example for Liskov?** A `Square` that extends `Rectangle`. If setting the width also changes the height, code that works for rectangles breaks.
- **Can you overdo it?** Yes. An interface with a single implementation that will never get a second one only adds a file to read.
- **Is dependency inversion the same as dependency injection?** No. *Inversion* is the principle: depend on an interface, not on a concrete class. *Injection* is a technique: the object gets what it needs from outside.

## Common trap

Reciting the five names. Prepare one example from your own work where following, or breaking, a principle made a difference.
