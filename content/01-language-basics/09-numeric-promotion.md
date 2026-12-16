---
id: numeric-promotion
title: Why does b = b + 1 fail to compile for a byte, while b += 1 works?
level: medium
java: all versions
---

## Short answer

Arithmetic on `byte`, `short` and `char` is done as `int`, so `b + 1` is an `int` and needs a cast to fit back into a `byte`. `b += 1` includes that cast automatically, which also means it can silently lose data.

<details>
<summary><strong>Deep dive</strong></summary>

In an arithmetic expression, Java first converts both operands to a common type:

1. If either is a `double`, both become `double`.
2. Otherwise `float`, then `long`, by the same rule.
3. Otherwise both become `int`, even if both are `byte`.

```java
public class NumericPromotion {
    public static void main(String[] args) {
        byte b = 127;
        // b = b + 1;       // doesn't compile: int can't be assigned to byte
        b += 1;             // same as b = (byte) (b + 1)
        System.out.println(b);

        long wrong = 1_000_000 * 1_000_000;
        long right = 1_000_000L * 1_000_000;
        System.out.println(wrong);
        System.out.println(right);

        System.out.println(5 / 2);
        System.out.println(5 / 2.0);
        System.out.println('a' + 1);
    }
}
```

```output
-128
-727379968
1000000000000
2
2.5
98
```

`wrong` overflows because both operands are `int`. The multiplication is finished before the result is widened to `long`, so the type on the left doesn't help.

Integer overflow never throws an exception. The value wraps around. Use `Math.addExact`, `Math.multiplyExact` or `Math.toIntExact` when you want an `ArithmeticException` instead.

</details>

## Likely follow-ups

- **Why does `byte b = 10;` compile without a cast?** `10` is a constant, and the compiler can see that it fits.
- **What is `Math.abs(Integer.MIN_VALUE)`?** It's still `Integer.MIN_VALUE`, a negative number, because `+2147483648` doesn't fit in an `int`.
- **How do you find the middle of two `int` indexes safely?** Use `low + (high - low) / 2` or `(low + high) >>> 1`. Plain `(low + high) / 2` can overflow.

## Common trap

Assuming that assigning to a `long` makes the calculation use `long`. At least one operand has to be a `long` before the operation happens.
