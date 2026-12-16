---
id: pass-by-value
title: Is Java pass-by-value or pass-by-reference?
level: easy
java: all versions
---

## Short answer

Always pass-by-value. For an object, the value that gets copied is the *reference*, so a method can change the object you passed in, but it can't make your variable point to a different object.

<details>
<summary><strong>Deep dive</strong></summary>

A method parameter is a new local variable that starts with a copy of the argument.

- **Primitive argument:** the number or boolean itself is copied. Changes stay inside the method.
- **Object argument:** the reference is copied. Both copies lead to the same object on the heap, so changes to that object are visible to the caller. Reassigning the parameter only redirects the method's own copy.

```java
public class PassByValue {
    static void mutate(StringBuilder sb)   { sb.append(" world"); }
    static void reassign(StringBuilder sb) { sb = new StringBuilder("replaced"); }

    public static void main(String[] args) {
        StringBuilder text = new StringBuilder("hello");

        mutate(text);
        System.out.println(text);

        reassign(text);
        System.out.println(text);
    }
}
```

```output
hello world
hello world
```

A quick test: in a pass-by-reference language you can write a `swap(a, b)` method that swaps the caller's variables. In Java you can't.

</details>

## Likely follow-ups

- **Why does `String` seem to behave differently?** It doesn't. `String` is immutable, so there is no method that could change it in place. All you can do is reassign, which the caller never sees.
- **How do you protect an object from being changed by a method?** Pass an immutable object or a defensive copy. Marking the parameter `final` only blocks reassignment.

## Common trap

"Primitives are passed by value and objects by reference." This is the most common wrong answer. Both are passed by value; for objects, the value is a reference.
