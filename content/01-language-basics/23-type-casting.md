---
id: type-casting
title: What is the difference between upcasting and downcasting?
level: medium
java: all versions, patterns from 16
---

## Short answer

Upcasting treats an object as its parent type. It's always safe and automatic. Downcasting goes back to the subtype, needs a cast, and throws a `ClassCastException` if the object isn't of that type. Check with `instanceof` first, best with a pattern.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class TypeCasting {
    static class Animal { String name() { return "animal"; } }
    static class Dog extends Animal {
        @Override String name() { return "dog"; }
        String fetch()          { return "stick"; }
    }

    public static void main(String[] args) {
        Animal a = new Dog();                                   // upcast, automatic
        System.out.println(a.name());                           // still a dog
        // a.fetch();                                           // doesn't compile: Animal has no fetch()

        if (a instanceof Dog d) System.out.println(d.fetch());  // check and cast in one step

        try {
            Dog wrong = (Dog) new Animal();
        } catch (ClassCastException e) {
            System.out.println("not a dog");
        }

        Animal nothing = null;
        System.out.println(nothing instanceof Dog);             // false, no exception

        System.out.println((int) 3.99 + " " + (byte) 300 + " " + Math.round(3.99));
    }
}
```

```output
dog
stick
not a dog
false
3 44 4
```

**A cast never changes an object.** It only changes how the compiler sees it.

**With numbers it's different.** A *widening* conversion, such as `int` to `long`, is automatic. A *narrowing* one needs a cast and can lose data: `(int) 3.99` cuts off the decimals, and `(byte) 300` keeps only the lowest 8 bits.

**Many `instanceof` checks in a row** are a sign that a method belongs in the class itself, or that a `switch` with patterns fits better.

</details>

## Likely follow-ups

- **What's the difference between `instanceof` and `getClass() ==`?** `instanceof` also accepts subclasses.
- **Does the compiler stop impossible casts?** Yes, if it can tell: `(Integer) "text"` doesn't compile.

## Common trap

Thinking that a cast converts an object: `(String) 5` doesn't compile, and `(String) (Object) 5` fails at run time. Use `String.valueOf(5)`.
