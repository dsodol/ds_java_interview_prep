---
id: bitwise-shift
title: What is the difference between >> and >>>, and between && and &?
level: medium
java: all versions
---

## Short answer

`>>` shifts right and keeps the sign. `>>>` fills with zeros, so a negative number becomes a large positive one. `&&` stops as soon as the result is clear, while `&` always evaluates both sides and also works on the bits of numbers.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class BitwiseShift {
    static boolean called(String name) { System.out.print(name + " "); return true; }

    public static void main(String[] args) {
        System.out.println((-8 >> 1) + " " + (-8 >>> 1) + " " + (3 << 2));

        boolean a = false && called("right");            // not called
        boolean b = false & called("right");             // called
        System.out.println();

        int flags = 0b0101;
        System.out.println((flags & 0b0100) != 0);       // is the bit set?
        System.out.println(Integer.toBinaryString(flags | 0b0010) + " " + Integer.toBinaryString(flags ^ 0b0001));

        System.out.println((1 << 32) + " " + (1L << 32));
        System.out.println(-7 % 3 + " " + Math.floorMod(-7, 3));
    }
}
```

```output
-4 2147483644 12
right 
true
111 100
1 4294967296
-1 2
```

- **Shifting by 32** does nothing to an `int`, because only the lowest five bits of the distance count. Use `1L` for more.
- **`%` keeps the sign** of the first number. For an index that mustn't be negative, use `Math.floorMod`.
- **`&&` makes this safe:** `if (s != null && !s.isEmpty())`. With `&`, it would throw.

**Where you meet this:** `HashMap` mixes hash codes with `h ^ (h >>> 16)`. `(low + high) >>> 1` finds the middle of two indexes without overflow. A `BitSet` or `EnumSet` is usually the better way to store flags.

</details>

## Likely follow-ups

- **What does `x ^ x` give?** 0. That's the trick for finding the one number that appears only once: XOR all of them.
- **How do you check for a power of two?** `n > 0 && (n & (n - 1)) == 0`.

## Common trap

Using `>>` on a hash code to get an index. Hash codes can be negative, and so is the result.
