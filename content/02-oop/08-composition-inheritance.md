---
id: composition-inheritance
title: Why is composition often preferred over inheritance?
level: medium
java: all versions
---

## Short answer

Inheritance makes a subclass depend on how its parent works inside, so a harmless-looking change in the parent can break it. With composition, a class holds another object and uses only its public methods, which is easier to change, test and swap.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class CompositionInheritance {
    static class Basket {
        private final List<String> items = new ArrayList<>();
        void add(String item)          { items.add(item); }
        void addAll(List<String> more) { for (String item : more) add(item); }
    }

    static class CountingBasket extends Basket {
        int count;
        @Override void add(String item)          { count++; super.add(item); }
        @Override void addAll(List<String> more) { count += more.size(); super.addAll(more); }
    }

    static class BasketCounter {
        private final Basket basket = new Basket();
        int count;
        void add(String item)          { count++; basket.add(item); }
        void addAll(List<String> more) { count += more.size(); basket.addAll(more); }
    }

    public static void main(String[] args) {
        CountingBasket inherited = new CountingBasket();
        inherited.addAll(List.of("tea", "milk"));
        System.out.println(inherited.count);

        BasketCounter composed = new BasketCounter();
        composed.addAll(List.of("tea", "milk"));
        System.out.println(composed.count);
    }
}
```

```output
4
2
```

`CountingBasket` counts twice, because the parent's `addAll` calls `add`, which is also overridden. Nothing in the parent's method names tells you that. If someone later rewrites `addAll` so it doesn't call `add`, the count changes again. This is known as the *fragile base class* problem.

`BasketCounter` doesn't care how `Basket` does its work.

**When inheritance is fine:** there's a true "is a" relationship, the subclass can be used anywhere the parent can, and you control both classes or the parent was designed to be extended.

</details>

## Likely follow-ups

- **Which principle says that a subclass must work wherever its parent does?** The Liskov substitution principle, the L in SOLID.
- **Where does the JDK get this wrong?** `Stack` extends `Vector`, so you can insert into the middle of a stack. `Properties` extends `Hashtable`, so you can store values that aren't strings.
- **Which design patterns use composition?** Decorator, Strategy and Adapter, among others.

## Common trap

"Never use inheritance." The advice is to prefer composition when all you want is to reuse code.
