---
id: var
title: Does var make Java dynamically typed?
level: easy
java: 10 and later
---

## Short answer

No. With `var`, the compiler works out the type from the value on the right, and that type never changes. It saves typing in the source code and makes no difference at run time.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;

public class VarDemo {
    public static void main(String[] args) {
        var count = 10;                          // int
        var names = new ArrayList<String>();     // ArrayList<String>
        names.add("Ada");
        // count = "ten";                        // doesn't compile: count is an int

        for (var name : names) {
            System.out.println(name + " " + count);
        }
    }
}
```

```output
Ada 10
```

**Where you can use it:** local variables with an initializer, loop variables and `try`-with-resources. Since Java 11 you can also use it for lambda parameters.

**Where you can't:** fields, method parameters, return types, or a variable with no initializer. `var x = null;` and `var f = () -> 1;` don't compile either, because there's no type to work out.

**When it helps:** when the type is obvious from the right side, or long and uninteresting, such as `Map.Entry<String, List<Order>>`. **When it hurts:** `var result = service.process(data);` tells the reader nothing.

</details>

## Likely follow-ups

- **What is the type of `var list = new ArrayList<>();`?** It's `ArrayList<Object>`, because nothing says what the elements are. This is rarely what you want.
- **Is `var` a keyword?** Not quite. It's a reserved type name, so old code with a variable called `var` still compiles. A class can't be named `var`.
- **Can `var` have a type you couldn't write down?** Yes. With `var x = new Object() { int count; };`, you can use `x.count`. Such types are called *non-denotable*.

## Common trap

Saying the variable has the interface type. `var names = new ArrayList<String>()` is an `ArrayList<String>`, not a `List<String>`.
