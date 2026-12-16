---
id: string-equality
title: What is the difference between == and equals() for strings?
level: easy
java: all versions
---

## Short answer

`==` checks whether two variables refer to the same object. `equals()` checks whether two strings contain the same characters. Always compare string content with `equals()`.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class StringEquality {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");

        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}
```

```output
true
false
true
```

`a == b` is `true` because both literals refer to one shared object in the *string pool*. `new String(...)` always creates a separate object, so `a == c` is `false` even though the text is the same.

Strings that come from user input, files, databases or HTTP requests are normally separate objects too. That's why `==` may appear to work in a small test that uses literals, then fail with real data.

</details>

## Likely follow-ups

- **How do you avoid a `NullPointerException` when comparing?** Use `Objects.equals(a, b)`, which handles `null` on either side, or put the constant first: `"admin".equals(role)`.
- **How do you ignore case?** Use `a.equalsIgnoreCase(b)`.
- **What does `equals()` do if a class doesn't override it?** It uses the version from `Object`, which is the same as `==`.

## Common trap

Saying that `==` "compares values" for strings because `"a" == "a"` is `true`. It still compares references. They just happen to be the same one.
