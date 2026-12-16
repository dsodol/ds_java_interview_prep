---
id: lambda-basics
title: What is a lambda expression?
level: easy
java: 8 and later
---

## Short answer

A short way to write a function and pass it around as a value. `x -> x * 2` takes `x` and returns `x * 2`. Its type is always an interface with exactly one abstract method, called a functional interface.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class LambdaBasics {
    interface Discount { int apply(int price); }

    static int checkout(int price, Discount discount) { return discount.apply(price); }

    public static void main(String[] args) {
        System.out.println(checkout(100, price -> price - 10));
        System.out.println(checkout(100, price -> {
            int half = price / 2;
            return half;
        }));

        List<String> words = new ArrayList<>(List.of("ccc", "a", "bb"));
        // Before Java 8:
        words.sort(new Comparator<String>() {
            @Override public int compare(String x, String y) { return x.length() - y.length(); }
        });
        // With a lambda:
        words.sort((x, y) -> x.length() - y.length());
        System.out.println(words);
    }
}
```

```output
90
50
[a, bb, ccc]
```

The compiler gets the parameter types from the interface, so you rarely write them. A body with one expression needs no `return` and no braces.

A lambda isn't just a shorter anonymous class. It doesn't create a class file of its own, and `this` refers to the surrounding object.

</details>

## Likely follow-ups

- **Can a lambda throw a checked exception?** Only if the interface method declares it. `Callable` does, `Function` and `Runnable` don't.
- **Can you overload a method on two functional interfaces?** Yes, but calls with a lambda can become ambiguous, and then you need a cast. Different names are better.

## Common trap

Writing long lambdas. If it has more than about three lines, move the code to a method with a good name and use a method reference.
