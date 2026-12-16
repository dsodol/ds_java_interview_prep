---
id: generic-array-varargs
title: What is heap pollution, and what does @SafeVarargs do?
level: hard
java: 7 and later
---

## Short answer

Heap pollution is when a variable of a generic type refers to an object of a different one, so a cast fails later somewhere else. Generic varargs can cause it, because they create an array of a generic type. `@SafeVarargs` is your promise that the method doesn't.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;

public class GenericArrayVarargs {
    @SuppressWarnings("unchecked")
    static void unsafe(List<String>... lists) {
        Object[] array = lists;          // allowed, arrays are covariant
        array[0] = List.of(42);          // no ArrayStoreException: at run time it's just a List
    }

    @SafeVarargs
    static <T> List<T> concat(List<? extends T>... lists) {
        List<T> result = new ArrayList<>();
        for (List<? extends T> list : lists) result.addAll(list);
        return result;
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) {
        System.out.println(concat(List.of(1, 2), List.of(3)));

        List<String>[] names = new List[] { List.of("Ada") };
        unsafe(names);
        try {
            String s = names[0].get(0);
        } catch (ClassCastException e) {
            System.out.println("failed far from the cause");
        }
    }
}
```

```output
[1, 2, 3]
failed far from the cause
```

A method is safe if it only reads from the varargs array: it doesn't store anything in it, and doesn't let it escape to other code.

`@SafeVarargs` removes the warning at the method and at every call. It's allowed only where the method can't be overridden: on constructors and on `static`, `final` or `private` methods.

</details>

## Likely follow-ups

- **What does an "unchecked" warning mean?** The compiler can't verify something at that place. Fix it if you can. If you've made sure it's safe, use `@SuppressWarnings("unchecked")` on the smallest possible piece of code and say why.
- **Where does the JDK use `@SafeVarargs`?** For example on `List.of(E...)` and `Arrays.asList(T...)`.

## Common trap

Adding `@SafeVarargs` just to silence the warning. It's a statement about your code, and the compiler doesn't check it.
