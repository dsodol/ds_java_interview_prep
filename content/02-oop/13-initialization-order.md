---
id: initialization-order
title: What happens if a constructor calls a method that a subclass overrides?
level: hard
java: all versions
---

## Short answer

The subclass version runs before the subclass fields have been initialized, so it sees default values such as `null` or `0`. Don't call overridable methods from a constructor.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class InitializationOrder {
    static class Base {
        static { System.out.println("1 Base static"); }
        { System.out.println("3 Base instance block"); }

        Base() {
            System.out.println("4 Base constructor, name = " + name());
        }
        String name() { return "base"; }
    }

    static class Child extends Base {
        static { System.out.println("2 Child static"); }
        private String name = "child";
        { System.out.println("5 Child instance block, name = " + name); }

        Child() { System.out.println("6 Child constructor"); }
        @Override String name() { return name; }
    }

    public static void main(String[] args) {
        new Child();
    }
}
```

```output
1 Base static
2 Child static
3 Base instance block
4 Base constructor, name = null
5 Child instance block, name = child
6 Child constructor
```

The order for a new object:

1. Static fields and static blocks, parent first. This happens once per class.
2. The parent's instance fields and blocks in source order, then its constructor body.
3. The child's instance fields and blocks, then its constructor body.

In step 4 the object is already a `Child`, so the call goes to `Child.name()`. But the child's fields aren't set until the parent constructor has finished.

**Safer designs:** pass the value to the parent constructor, make the method `private` or `final`, or use a static factory method that creates the object and then calls the setup step.

**New in Java 25:** a constructor can assign its own fields *before* calling `super(...)`. An overridden method would then see the assigned value. Avoiding the call is still the simpler rule.

</details>

## Likely follow-ups

- **What would it print if the field were `private final String name = "child"`?** `name = child`. The field would be a constant variable, so the compiler puts the value directly into `name()`.
- **What other ways can an unfinished object leak?** Registering `this` as a listener or starting a thread inside the constructor. Other code may then use the object before it's ready.

## Common trap

Saying that the parent constructor calls its own version of the method. It's a normal virtual call, so the subclass version runs.
