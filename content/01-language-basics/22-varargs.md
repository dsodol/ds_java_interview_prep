---
id: varargs
title: What are varargs?
level: medium
java: 5 and later
---

## Short answer

A parameter such as `String... names` accepts any number of values, including none. Inside the method, it's an array. It must be the last parameter, and there can be only one.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class Varargs {
    static String join(String separator, String... parts) { return parts.length + ":" + String.join(separator, parts); }
    static String count(Object... items) { return items == null ? "null" : String.valueOf(items.length); }

    public static void main(String[] args) {
        System.out.println(join("-"));
        System.out.println(join("-", "a", "b"));
        System.out.println(join("-", new String[] {"x", "y", "z"}));    // an array works too

        System.out.println(count(1, 2, 3));
        System.out.println(count(new int[] {1, 2, 3}));                 // one object: the array itself
        System.out.println(count((Object[]) null) + " " + count((Object) null));
    }
}
```

```output
0:
2:a-b
3:x-y-z
3
1
null 1
```

- **An `int[]` isn't an `Object[]`.** So `count(new int[] {...})` passes a single object.
- **`null` is ambiguous:** does it mean no array, or an array with one `null`? The compiler warns, and you decide with a cast.
- **Overloads:** a method without varargs always wins if it fits. That's why `List.of` has versions for up to ten elements. They avoid creating an array.

</details>

## Likely follow-ups

- **How do you require at least one value?** `static int max(int first, int... rest)`.
- **What about generics?** `T...` creates an array of a generic type and gives a warning. See `@SafeVarargs`.

## Common trap

Adding a varargs overload to an existing API. Calls that were clear before can suddenly be ambiguous.
