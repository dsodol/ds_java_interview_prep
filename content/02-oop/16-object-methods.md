---
id: object-methods
title: Which methods does every object inherit from Object?
level: easy
java: all versions
---

## Short answer

`equals`, `hashCode` and `toString`, which you often override. `getClass`, which tells the type at run time. `wait`, `notify` and `notifyAll` for threads. And `clone` and `finalize`, which you should avoid.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ObjectMethods {
    static class Plain {}
    static class Named {
        private final String name;
        Named(String name) { this.name = name; }
        @Override public String toString() { return "Named[" + name + "]"; }
    }

    public static void main(String[] args) {
        System.out.println(new Plain().toString().startsWith("ObjectMethods$Plain@"));
        System.out.println(new Named("ada"));
        System.out.println(new Named("ada").equals(new Named("ada")));    // not overridden: same as ==

        Object o = new int[0];
        System.out.println(o.getClass().getSimpleName() + " " + (o instanceof Object));
    }
}
```

```output
true
Named[ada]
false
int[] true
```

| Method | Default behavior | Override it? |
|---|---|---|
| `toString` | Class name and hash code | Yes, it helps in logs |
| `equals`, `hashCode` | Identity | Together, for values |
| `getClass` | The class at run time | Not possible, it's `final` |
| `wait`, `notify`, `notifyAll` | Waiting for a condition | Not possible |
| `clone` | Shallow copy, if `Cloneable` | Better not |
| `finalize` | Nothing | Never |

Every class extends `Object`, directly or not. Arrays are objects as well. Interfaces don't extend it, but you can call these methods on every reference.

</details>

## Likely follow-ups

- **What belongs in `toString`?** What helps to recognize the object. No passwords or personal data, because it ends up in logs.
- **What is `System.identityHashCode`?** The hash code that `Object.hashCode()` would give, even if the class overrides it.

## Common trap

Leaving out `wait` and `notify`. Interviewers like to ask why they're in `Object`: because every object can be used as a lock.
