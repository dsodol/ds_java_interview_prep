---
id: number-conversion
title: Convert numbers: binary, text to int, Roman numerals
level: easy
java: all versions
---

## Short answer

For other bases, divide again and again and collect the remainders from the back. To turn text into a number, multiply the result by ten for each digit and add it, and check for overflow. With Roman numerals, subtract a sign if a larger one follows.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class NumberConversion {
    static String toBase(int n, int base) {                          // n >= 0
        if (n == 0) return "0";
        StringBuilder out = new StringBuilder();
        for (; n > 0; n /= base) out.append(Character.forDigit(n % base, base));
        return out.reverse().toString();
    }
    static int parse(String s) {
        boolean negative = s.startsWith("-");
        if (s.length() == (negative ? 1 : 0)) throw new NumberFormatException("empty");
        int result = 0;                                               // collect as a negative number: the range is larger
        for (int i = negative ? 1 : 0; i < s.length(); i++) {
            int digit = Character.digit(s.charAt(i), 10);
            if (digit < 0) throw new NumberFormatException("not a digit: " + s.charAt(i));
            result = Math.subtractExact(Math.multiplyExact(result, 10), digit);
        }
        return negative ? result : Math.negateExact(result);
    }
    static int fromRoman(String s) {
        Map<Character, Integer> value = Map.of('I', 1, 'V', 5, 'X', 10, 'L', 50, 'C', 100, 'D', 500, 'M', 1000);
        int sum = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = value.get(s.charAt(i));
            sum += i + 1 < s.length() && v < value.get(s.charAt(i + 1)) ? -v : v;
        }
        return sum;
    }
    static String toRoman(int n) {
        int[] values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
        String[] signs = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < values.length; i++) for (; n >= values[i]; n -= values[i]) out.append(signs[i]);
        return out.toString();
    }

    public static void main(String[] args) {
        System.out.println(toBase(10, 2) + " " + toBase(255, 16) + " " + Integer.parseInt("1010", 2));
        System.out.println(parse("-2147483648") + " " + parse("42"));
        try { parse("2147483648"); } catch (ArithmeticException e) { System.out.println(e.getMessage()); }
        System.out.println(fromRoman("MCMXCIV") + " " + toRoman(2026));
    }
}
```

```output
1010 ff 10
-2147483648 42
integer overflow
1994 MMXXVI
```

**In the JDK:** `Integer.toBinaryString`, `toHexString`, `toString(n, base)` and `parseInt(text, base)`.

**Why collect as a negative number?** `int` reaches from −2,147,483,648 to 2,147,483,647. The smallest number has no positive counterpart. `Integer.parseInt` does it the same way.

**What to clarify:** are spaces at the beginning allowed? A plus sign? What happens with wrong input: an exception or zero?

</details>

## Likely follow-ups

- **How do you reverse the digits of an integer?** `result = result * 10 + n % 10`, with a check for overflow.
- **How do you add two very large numbers given as text?** Digit by digit from the back, with a carry.

## Common trap

Turning a character into a digit with `(int) c`. `'7'` becomes 55. It's `c - '0'`.
