---
id: oop-principles
title: What are the four principles of object-oriented programming?
level: easy
java: all versions
---

## Short answer

Encapsulation hides an object's data behind methods. Abstraction shows what something does, not how. Inheritance lets a class build on another. Polymorphism lets the same call behave differently depending on the actual object.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.List;

public class OopPrinciples {
    interface Payment {                          // abstraction: what, not how
        String pay(int cents);
    }

    static abstract class LoggedPayment implements Payment {
        private int count;                       // encapsulation: only this class changes it

        protected String log(String text) {
            count++;
            return text + " (payment " + count + ")";
        }
    }

    static class Card extends LoggedPayment {    // inheritance: reuses log()
        public String pay(int cents) { return log("Card charged " + cents); }
    }

    static class Cash extends LoggedPayment {
        public String pay(int cents) { return log("Cash taken " + cents); }
    }

    public static void main(String[] args) {
        for (Payment p : List.of(new Card(), new Cash())) {
            System.out.println(p.pay(500));      // polymorphism: the object decides
        }
    }
}
```

```output
Card charged 500 (payment 1)
Cash taken 500 (payment 1)
```

Why each one matters in real code:

- **Encapsulation** lets a class protect its own rules. If `balance` is private, only the class's own methods can make it negative.
- **Abstraction** lets callers depend on `Payment`, so you can add `GiftCard` without changing them.
- **Inheritance** shares code, but ties the subclass closely to its parent. Prefer composition unless there's a real "is a" relationship.
- **Polymorphism** replaces long `if`/`else` chains that check an object's type.

</details>

## Likely follow-ups

- **What's the difference between abstraction and encapsulation?** Abstraction is about the outside: which operations you offer. Encapsulation is about the inside: keeping data and details from being touched directly.
- **Can you have polymorphism without inheriting from a class?** Yes. Implementing an interface is enough, and it's the more common way in modern Java.

## Common trap

Reciting four definitions and stopping there. Have one example ready from code you've worked on, because that's usually the next question.
