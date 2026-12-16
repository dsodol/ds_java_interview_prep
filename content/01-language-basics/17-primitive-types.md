---
id: primitive-types
title: What primitive types does Java have, and what are their default values?
level: easy
java: all versions
---

## Short answer

Eight: `byte`, `short`, `int`, `long`, `float`, `double`, `char` and `boolean`. As fields they start at 0, `false` or `'\u0000'`. References start at `null`. Local variables have no default and must be assigned before you use them.

<details>
<summary><strong>Deep dive</strong></summary>

| Type | Size | Range |
|---|---|---|
| `byte` | 8 bits | -128 to 127 |
| `short` | 16 bits | -32,768 to 32,767 |
| `int` | 32 bits | about ±2.1 billion |
| `long` | 64 bits | about ±9.2 × 10¹⁸ |
| `float` | 32 bits | about 7 digits |
| `double` | 64 bits | about 15 digits |
| `char` | 16 bits | 0 to 65,535 |
| `boolean` | Not defined | `true` or `false` |

```java
public class PrimitiveTypes {
    static int number;          // class variable
    boolean flag;               // instance variable
    char letter;
    String text;

    public static void main(String[] args) {
        PrimitiveTypes p = new PrimitiveTypes();
        System.out.println(number + " " + p.flag + " " + (int) p.letter + " " + p.text);

        int local;
        // System.out.println(local);   // doesn't compile: not initialized

        Integer boxed = 5;              // autoboxing: Integer.valueOf(5)
        int back = boxed + 1;           // unboxing
        System.out.println(back + " " + Integer.parseInt("42") + " " + Integer.toBinaryString(10));
    }
}
```

```output
0 false 0 null
6 42 1010
```

**Wrapper classes** such as `Integer` turn a primitive into an object. You need them for collections and generics, and when a value may be missing (`null`).

| | Local variable | Instance variable | Class variable (`static`) |
|---|---|---|---|
| Belongs to | A method call | An object | The class |
| Default value | None | Yes | Yes |

</details>

## Likely follow-ups

- **How do you choose between `int` and `Integer`?** Use `int` unless you need `null` or an object.
- **Is a `char` a number?** Yes, without a sign. That's why `'a' + 1` is 98.

## Common trap

Comparing two `Integer`s with `==`. It compares the objects, and works only by luck for small numbers.
