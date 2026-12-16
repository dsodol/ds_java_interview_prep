---
id: constructors
title: In what order do constructors run in a class hierarchy?
level: medium
java: all versions, with changes in 25
---

## Short answer

Parent first, then child. Every constructor begins by calling another one, either `this(...)` or `super(...)`. If you write neither, the compiler inserts `super()`, which fails to compile if the parent has no accessible constructor without arguments.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class Constructors {
    static class Vehicle {
        Vehicle(int wheels) { System.out.println("Vehicle with " + wheels + " wheels"); }
    }

    static class Car extends Vehicle {
        Car() {
            this("unnamed");
            System.out.println("Car()");
        }

        Car(String name) {
            super(4);
            System.out.println("Car(" + name + ")");
        }
    }

    public static void main(String[] args) {
        new Car();
    }
}
```

```output
Vehicle with 4 wheels
Car(unnamed)
Car()
```

- **Default constructor:** the compiler adds one without arguments only if the class declares no constructor at all. Adding your first constructor removes it, which can break subclasses and frameworks that relied on it.
- **Constructors aren't inherited.** `Car` can't be created with `new Car(4)` just because `Vehicle` takes an `int`.
- **`this(...)` helps avoid repetition.** Let the shorter constructors call the most complete one.

**New in Java 25:** before that, `this(...)` or `super(...)` had to be the very first statement. Java 25 lets you put other statements before it, for example to check an argument, as long as they don't use the object that is still being created.

</details>

## Likely follow-ups

- **Can a constructor be `private`?** Yes. It's used for singletons, utility classes and classes that are created through factory methods.
- **What are the benefits of a static factory method?** It has a name, can return a cached object, and can return a subtype. `List.of` does all three.
- **What is `this` for?** It's the current object. You need it if a parameter has the same name as a field (`this.name = name`), to call another constructor (`this(...)`), and to pass the object on.

## Common trap

"Every class has a constructor without arguments." Only if you write one, or write no constructors at all.
