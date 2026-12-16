---
id: arrays-maximum-subarray
title: Find the maximum subarray sum and the best day to buy and sell
level: medium
java: all versions
---

## Short answer

Kadane's algorithm: at each position, either extend the current part or start again here, whichever is larger. Remember the best sum. For the stock, remember the lowest price so far and compare the profit each day. Both take one pass, O(n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class MaximumSubarray {
    static int maxSum(int[] a) {
        int current = a[0], best = a[0];
        for (int i = 1; i < a.length; i++) {
            current = Math.max(a[i], current + a[i]);          // start here, or go on?
            best = Math.max(best, current);
        }
        return best;
    }
    static int bestProfit(int[] prices) {
        int lowest = Integer.MAX_VALUE, profit = 0;
        for (int p : prices) { lowest = Math.min(lowest, p); profit = Math.max(profit, p - lowest); }
        return profit;
    }
    static int longestWithSumZero(int[] a) {                   // prefix sums
        Map<Integer, Integer> first = new HashMap<>(Map.of(0, -1));
        int sum = 0, best = 0;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            Integer before = first.putIfAbsent(sum, i);
            if (before != null) best = Math.max(best, i - before);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxSum(new int[] {-2, 1, -3, 4, -1, 2, 1, -5, 4}) + " " + maxSum(new int[] {-3, -1, -2}));
        System.out.println(bestProfit(new int[] {7, 1, 5, 3, 6, 4}) + " " + bestProfit(new int[] {5, 4, 3}));
        System.out.println(longestWithSumZero(new int[] {15, -2, 2, -8, 1, 7, 10, 23}));
    }
}
```

```output
6 -1
5 0
5
```

**The idea behind prefix sums:** if the sum up to position 2 and up to position 7 are the same, everything in between adds up to zero. With `sum - k` in place of `sum`, you find parts with the sum *k*.

**Kadane is dynamic programming** in its simplest form: the result at each position depends only on the one before.

**If you can buy and sell any number of times,** add up all the rises from one day to the next.

</details>

## Likely follow-ups

- **How do you also return the start and end?** Remember the position when you start again, and store both when there's a new best value.
- **What about the largest product?** Keep both the largest and the smallest value, because a negative number swaps them.

## Common trap

Starting with `best = 0`. With only negative numbers, the answer is then wrong.
