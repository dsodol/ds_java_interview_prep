---
id: abstract-class-interface
title: When do you use an abstract class and when an interface?
level: easy
java: 8 and later
---

## Short answer

Use an interface to describe what a type can do. Use an abstract class when related classes need to share fields or constructor logic. A class can implement many interfaces but extend only one class, so start with an interface.

<details>
<summary><strong>Deep dive</strong></summary>

| | Interface | Abstract class |
|---|---|---|
| Instance fields | No, only constants | Yes |
| Constructors | No | Yes |
| Methods with a body | `default`, `static`, `private` | Any |
| How many per class | Many | One |

Since Java 8, interfaces can contain `default` and `static` methods. Since Java 9, they can also have `private` ones. So "interfaces have no code" is out of date. The difference that remains is *state*: an interface can't have instance fields.

If two interfaces provide the same `default` method, the class must settle the conflict:

```java
public class DefaultConflict {
    interface Printer { default String status() { return "printer ready"; } }
    interface Scanner { default String status() { return "scanner ready"; } }

    static class Copier implements Printer, Scanner {
        @Override
        public String status() {
            return Printer.super.status() + ", " + Scanner.super.status();
        }
    }

    public static void main(String[] args) {
        System.out.println(new Copier().status());
    }
}
```

```output
printer ready, scanner ready
```

Without that override, `Copier` doesn't compile. If the conflict is between a superclass method and an interface default, the superclass wins.

**Using both:** the JDK often pairs them, as with `List` and `AbstractList`. Callers depend on the interface, and implementers can save work by extending the abstract class.

</details>

## Likely follow-ups

- **Why were `default` methods added?** To let existing interfaces grow without breaking the classes that implement them. `Collection.stream()` and `List.sort()` were added this way.
- **What is a functional interface?** An interface with exactly one abstract method. You can implement it with a lambda.
- **What is the diamond problem?** A class gets the same method from two sides. Java allows only one parent class, so it can only happen with default methods. Then you must override the method, and can choose with `A.super.method()`.

## Common trap

"An abstract class must have an abstract method." It doesn't have to. Marking a class `abstract` only prevents creating it directly.
