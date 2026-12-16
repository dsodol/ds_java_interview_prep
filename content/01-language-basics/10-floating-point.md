---
id: floating-point
title: Why is 0.1 + 0.2 not equal to 0.3, and how should you store money?
level: medium
java: all versions
---

## Short answer

`double` stores binary fractions, and 0.1, 0.2 and 0.3 have no exact binary form, so tiny errors show up. For money, use `BigDecimal` created from a string, or a `long` holding the smallest unit, such as cents.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.math.BigDecimal;

public class FloatingPoint {
    public static void main(String[] args) {
        System.out.println(0.1 + 0.2);
        System.out.println(0.1 + 0.2 == 0.3);

        System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));
        System.out.println(new BigDecimal(0.1));

        BigDecimal a = new BigDecimal("1.0");
        BigDecimal b = new BigDecimal("1.00");
        System.out.println(a.equals(b));
        System.out.println(a.compareTo(b) == 0);

        System.out.println(Double.NaN == Double.NaN);
        System.out.println(1.0 / 0);
    }
}
```

```output
0.30000000000000004
false
0.3
0.1000000000000000055511151231257827021181583404541015625
false
true
false
Infinity
```

- **Create `BigDecimal` from a string** or with `BigDecimal.valueOf(0.1)`. `new BigDecimal(0.1)` keeps the binary error you were trying to avoid.
- **Compare with `compareTo`.** `equals` also compares the scale, so `1.0` and `1.00` are different.
- **Give a rounding mode when dividing.** `BigDecimal.ONE.divide(new BigDecimal("3"))` throws an `ArithmeticException`, because the decimal expansion never ends.
- **For measurements and science, `double` is the right choice.** Compare with a tolerance, such as `Math.abs(a - b) < 1e-9`, chosen to suit the size of your numbers.

</details>

## Likely follow-ups

- **Why does `1 / 0` throw but `1.0 / 0` doesn't?** Integers have no value for infinity, so you get an `ArithmeticException`. Floating-point numbers follow the IEEE 754 standard, which defines `Infinity` and `NaN`.
- **How do you check for `NaN`?** Use `Double.isNaN(x)`. `NaN` isn't equal to anything, including itself.

## Common trap

"Use `float` to save memory, the precision is fine." A `float` has only about 7 significant decimal digits. It can't even hold every `int` value exactly.
