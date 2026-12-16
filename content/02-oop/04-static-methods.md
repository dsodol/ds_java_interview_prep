---
id: static-methods
title: Can you override a static method?
level: easy
java: all versions
---

## Short answer

No. A static method belongs to a class, not to an object, so there is nothing to choose at run time. A subclass can declare a static method with the same signature, but that *hides* the original instead of overriding it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StaticMethods {
    static class Parent {
        static String kind() { return "parent"; }
        String name()        { return "parent"; }
    }

    static class Child extends Parent {
        static String kind() { return "child"; }
        @Override
        String name()        { return "child"; }
    }

    public static void main(String[] args) {
        Parent p = new Child();
        System.out.println(p.name());   // overridden: uses the object
        System.out.println(p.kind());   // hidden: uses the variable's type

        Parent nothing = null;
        System.out.println(nothing.kind());
    }
}
```

```output
child
parent
parent
```

The last line doesn't throw a `NullPointerException`. The compiler turns `nothing.kind()` into `Parent.kind()` and never uses the object. That's why you should call static methods through the class name.

**What static is good for:** constants, pure helper methods such as `Math.max`, and factory methods such as `List.of`. **What to avoid:** static fields that change. They are shared by every thread and every test, which makes bugs hard to reproduce.

</details>

## Likely follow-ups

- **Why can't a static method use `this`?** It runs without an object, so there's nothing for `this` to refer to.
- **When does a `static` block run?** Once, when the class is initialized, which normally happens the first time it's used.
- **Are static fields garbage collected?** The objects they refer to stay reachable for as long as the class is loaded. A static collection that only ever grows is a classic memory leak.

## Common trap

Saying it "works" because the code compiles. Add `@Override` to the static method and the compiler rejects it.
