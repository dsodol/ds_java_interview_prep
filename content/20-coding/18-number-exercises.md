---
id: number-exercises
title: Fibonacci, primes, greatest common divisor and other number exercises
level: easy
java: all versions
---

## Short answer

Write Fibonacci with a loop or with stored results. The simple recursion is O(2ⁿ). For a prime, test divisors up to the square root. All primes up to a limit come from the sieve of Eratosthenes. The greatest common divisor comes from Euclid.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class NumberExercises {
    static long fibonacci(int n) { long a = 0, b = 1; for (int i = 0; i < n; i++) { long next = a + b; a = b; b = next; } return a; }
    static long factorial(int n) { return n < 2 ? 1 : Math.multiplyExact(n, factorial(n - 1)); }        // up to 20
    static boolean prime(int n) {
        if (n < 2) return false;
        for (int d = 2; (long) d * d <= n; d++) if (n % d == 0) return false;
        return true;
    }
    static List<Integer> primesUpTo(int max) {
        BitSet crossedOut = new BitSet();
        List<Integer> primes = new ArrayList<>();
        for (int n = 2; n <= max; n++) if (!crossedOut.get(n)) { primes.add(n); for (long m = (long) n * n; m <= max; m += n) crossedOut.set((int) m); }
        return primes;
    }
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
    static int digitSum(int n)   { int sum = 0; for (; n > 0; n /= 10) sum += n % 10; return sum; }
    static boolean armstrong(int n) {                                    // 153 = 1³ + 5³ + 3³
        int digits = String.valueOf(n).length(), sum = 0;
        for (int x = n; x > 0; x /= 10) sum += (int) Math.round(Math.pow(x % 10, digits));
        return sum == n;
    }
    static boolean perfect(int n) { int sum = 1; for (int d = 2; d * d <= n; d++) if (n % d == 0) sum += d + (d * d == n ? 0 : n / d); return n > 1 && sum == n; }

    public static void main(String[] args) {
        System.out.println(fibonacci(10) + " " + fibonacci(90) + " " + factorial(10));
        System.out.println(prime(97) + " " + prime(91) + " " + prime(1) + " " + primesUpTo(30));
        System.out.println("gcd " + gcd(48, 18) + ", lcm " + 48 / gcd(48, 18) * 18 + ", digits " + digitSum(1234));
        System.out.println(armstrong(153) + " " + armstrong(154) + " " + perfect(28) + " " + perfect(27));
        StringJoiner fizz = new StringJoiner(" ");
        for (int i = 1; i <= 15; i++) fizz.add(i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : "" + i);
        System.out.println(fizz);
    }
}
```

```output
55 2880067194370816120 3628800
true false false [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
gcd 6, lcm 144, digits 10
true false true false
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz
```

**Why only up to the square root?** If a number has a divisor above its root, it also has one below.

**The overflow trap:** `d * d <= n` overflows near the end of `int`. Hence the `long`. The factorial of 21 no longer fits into a `long`. Then use `BigInteger`.

| Task | One line |
|---|---|
| Is it even? | `(n & 1) == 0`, also right for negative numbers |
| Power of two? | `n > 0 && (n & (n - 1)) == 0` |
| Leap year? | `java.time.Year.isLeap(2028)` |
| Random from 5 to 10 | `ThreadLocalRandom.current().nextInt(5, 11)` |
| Swap two numbers | With a third variable. The trick without one only makes it harder to read |

</details>

## Likely follow-ups

- **What's the difference between memoization and dynamic programming?** Memoization goes from the top down and remembers results. Dynamic programming builds up from the smallest case.
- **How do you calculate powers fast?** By squaring: x¹⁰ = (x⁵)². O(log n).

## Common trap

Testing for odd numbers with `n % 2 == 1`. For −3, the result is −1.
