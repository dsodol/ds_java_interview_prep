---
id: overloading-overriding
title: What is the difference between overloading and overriding?
level: easy
java: all versions
---

## Short answer

Overloading means several methods share a name but have different parameters. The compiler picks one using the declared types. Overriding means a subclass replaces an inherited method. The JVM picks one at run time using the actual object.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class OverloadingOverriding {
    static class Animal {
        String sound() { return "..."; }
    }

    static class Dog extends Animal {
        @Override
        String sound() { return "Woof"; }
    }

    static String describe(Animal a) { return "some animal"; }
    static String describe(Dog d)    { return "a dog"; }

    public static void main(String[] args) {
        Animal pet = new Dog();

        System.out.println(pet.sound());     // overriding: uses the object, a Dog
        System.out.println(describe(pet));   // overloading: uses the variable, an Animal
    }
}
```

```output
Woof
some animal
```

**Rules for overriding**

- The name and parameter types must match.
- The return type can be the same or a subtype. This is called a *covariant return type*.
- Access can't become more restrictive. A `public` method must stay `public`.
- It can't declare new or broader checked exceptions.
- `private`, `static` and `final` methods can't be overridden.

**Rules for overloading:** the parameter list must differ. A different return type alone doesn't compile.

</details>

## Likely follow-ups

- **Why use `@Override`?** The compiler then reports an error if nothing is actually overridden, for example because of a typo or a wrong parameter type.
- **Can you overload `main`?** Yes, but the JVM still starts the standard entry point, such as `main(String[] args)`.
- **What are static and dynamic binding?** With *static* (early) binding, the compiler decides: overloaded, static, private and final methods. With *dynamic* (late) binding, the object decides at run time: overridden methods.

## Common trap

Writing `public boolean equals(Person other)`. That overloads `equals(Object)` instead of overriding it, so collections ignore it. `@Override` would have caught the mistake.
