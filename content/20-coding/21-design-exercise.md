---
id: design-exercise
title: Design a vending machine (object-oriented design)
level: hard
java: all versions
---

## Short answer

First clarify what it must do, then find the objects and their tasks, then write the core with clean rules. For a vending machine, that's an inventory, coins, and a clear order: insert, choose, pay out change. Money is calculated in cents, and nothing changes until everything has been checked.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class DesignExercise {
    enum Coin { C200(200), C100(100), C50(50), C20(20), C10(10); final int cents; Coin(int cents) { this.cents = cents; } }
    record Product(String name, int cents) {}
    record Sale(Product product, List<Coin> change) {}
    static class VendingException extends RuntimeException { VendingException(String m) { super(m); } }

    static class VendingMachine {
        private final Map<String, Deque<Product>> slots = new TreeMap<>();
        private final Map<Coin, Integer> coins = new EnumMap<>(Coin.class);
        private final List<Coin> inserted = new ArrayList<>();

        void fill(String slot, Product p, int count) { for (int i = 0; i < count; i++) slots.computeIfAbsent(slot, s -> new ArrayDeque<>()).add(p); }
        void insert(Coin c) { inserted.add(c); }
        List<Coin> cancel() { var back = List.copyOf(inserted); inserted.clear(); return back; }

        Sale choose(String slot) {
            Deque<Product> products = slots.getOrDefault(slot, new ArrayDeque<>());
            if (products.isEmpty()) throw new VendingException("sold out");
            int paid = inserted.stream().mapToInt(c -> c.cents).sum(), price = products.peek().cents();
            if (paid < price) throw new VendingException((price - paid) + " cents missing");

            Map<Coin, Integer> available = new EnumMap<>(Coin.class);          // work on a copy
            available.putAll(coins);
            inserted.forEach(c -> available.merge(c, 1, Integer::sum));
            List<Coin> change = change(paid - price, available);

            coins.clear(); coins.putAll(available);                             // only now does anything change
            inserted.clear();
            return new Sale(products.remove(), change);
        }
        private static List<Coin> change(int cents, Map<Coin, Integer> available) {
            List<Coin> result = new ArrayList<>();
            for (Coin c : Coin.values())
                while (cents >= c.cents && available.getOrDefault(c, 0) > 0) { result.add(c); available.merge(c, -1, Integer::sum); cents -= c.cents; }
            if (cents > 0) throw new VendingException("no change");
            return result;
        }
    }

    public static void main(String[] args) {
        VendingMachine m = new VendingMachine();
        m.fill("A1", new Product("water", 150), 1);
        attempt(m, "A1");
        m.insert(Coin.C200); attempt(m, "A1");                                  // it can't give 50 back
        m.cancel();
        m.insert(Coin.C50); m.insert(Coin.C50); m.insert(Coin.C100); attempt(m, "A1");
        m.insert(Coin.C200); attempt(m, "A1");
        System.out.println("returned " + m.cancel());
    }
    static void attempt(VendingMachine m, String slot) {
        try { System.out.println(m.choose(slot)); } catch (VendingException e) { System.out.println(e.getMessage()); }
    }
}
```

```output
150 cents missing
no change
Sale[product=Product[name=water, cents=150], change=[C50]]
sold out
returned [C200]
```

**How to approach such tasks** (parking garage, elevator, library, chess)

1. **Ask:** who uses it? What's the most important action? What's out of scope?
2. **Find the nouns and verbs:** things become classes, actions become methods.
3. **Give each rule one owner:** the machine knows the order, the change function knows the coins.
4. **Write the main path,** then the errors.
5. **Talk about extensions:** paying by card becomes an interface `Payment`, different prices by the time of day a `PricePolicy`.

**What interviewers look at:** clear names, small classes, no public fields, unchangeable values, and the question "what happens if…?".

**The state pattern** is often expected here: `Waiting`, `HasMoney`, `Dispensing`. It's worth it if the states really behave differently. Here, a check for the amount is enough.

</details>

## Likely follow-ups

- **Is giving change with the largest coin first always right?** It isn't for all sets of coins, and not if certain coins run out: 60 cents from one 50 and three 20s. Then you need to try out combinations.
- **How do you make it thread-safe?** A real machine serves one customer at a time. With several, protect `choose` with a lock.

## Common trap

Starting to write at once. Five minutes of questions save you from the wrong design.
