---
id: nested-classes
title: What is the difference between a static nested class and an inner class?
level: medium
java: all versions
---

## Short answer

An inner class belongs to an instance of the outer class and can use its fields. A static nested class has no such link and behaves like a normal class that happens to live inside another. Use `static` unless you need the outer object.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class NestedClasses {
    private final String name;
    NestedClasses(String name) { this.name = name; }

    class Inner {
        String hello() { return "inner of " + name; }
    }

    static class Nested {
        String hello() { return "nested, no outer object"; }
    }

    public static void main(String[] args) {
        NestedClasses outer = new NestedClasses("A");
        NestedClasses.Inner inner = outer.new Inner();

        System.out.println(inner.hello());
        System.out.println(new NestedClasses.Nested().hello());
    }
}
```

```output
inner of A
nested, no outer object
```

There are four kinds of nested class:

- **Static nested:** good for helpers and builders, such as `Map.Entry` implementations.
- **Inner:** good when each instance works on one outer object, such as a list's iterator.
- **Local:** declared inside a method.
- **Anonymous:** declared and created in one expression. Lambdas have replaced most of them.

**Why the link matters:** an inner object that uses its outer object keeps it in memory. If a long-lived cache or a background task holds a small inner object, the whole outer object stays too. Anonymous classes have the same risk. A lambda keeps the outer object only if it uses `this` or an instance member.

</details>

## Likely follow-ups

- **Can a static nested class read the outer class's private fields?** Yes, but it needs an instance to read them from.
- **What does `this` mean in a lambda and in an anonymous class?** In a lambda, it's the surrounding object. In an anonymous class, it's the anonymous object itself.
- **Are nested records, enums and interfaces static?** Yes, always, even without the keyword.

## Common trap

Forgetting `static` on a nested class used for JSON. Libraries such as Jackson can't create an inner class on its own, because they have no outer instance to give it.
