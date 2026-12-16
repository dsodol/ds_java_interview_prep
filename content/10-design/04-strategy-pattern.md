---
id: strategy-pattern
title: How would you replace a long if/else or switch with the strategy pattern?
level: medium
java: 8 and later
---

## Short answer

Put each branch behind a common interface and choose the right one by key, for example from a map. New cases are added without touching the existing code, and each can be tested on its own. For small cases, the strategy can be a lambda.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.Map;
import java.util.function.IntUnaryOperator;

public class StrategyPattern {
    enum Customer { REGULAR, MEMBER, STAFF }

    static final Map<Customer, IntUnaryOperator> DISCOUNTS = Map.of(
            Customer.REGULAR, price -> price,
            Customer.MEMBER,  price -> price * 90 / 100,
            Customer.STAFF,   price -> price / 2);

    static int pay(Customer customer, int price) { return DISCOUNTS.get(customer).applyAsInt(price); }

    public static void main(String[] args) {
        for (Customer c : Customer.values()) System.out.println(c + " " + pay(c, 200));
    }
}
```

```output
REGULAR 200
MEMBER 180
STAFF 100
```

**With Spring,** you can let the container collect the strategies. If several beans implement `PaymentMethod`, you can inject all of them:

```
PaymentService(List<PaymentMethod> methods) {
    this.byType = methods.stream().collect(toMap(PaymentMethod::type, m -> m));
}
```

A new payment method is then a new class with `@Component`, and nothing else changes.

**When a `switch` is better:** if the cases are fixed, short, and you want to see them side by side. With an enum or sealed type, the compiler even tells you if one is missing. The map above doesn't.

</details>

## Likely follow-ups

- **How is it different from the State pattern?** The structure is the same. With Strategy, the caller chooses. With State, the object changes its own behavior as it moves from one state to the next.
- **How do you handle an unknown key?** Decide it on purpose: an exception with a clear message, or a default strategy.

## Common trap

Using the pattern for two cases that never change. A simple `if` is easier to read.
