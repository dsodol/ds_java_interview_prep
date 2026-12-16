---
id: dynamic-programming
title: What is dynamic programming? Solve climbing stairs, coin change and the longest common subsequence
level: hard
java: all versions
---

## Short answer

You split a problem into smaller ones that occur again and again, and solve each only once. Define what a state means, how it follows from smaller ones, and where it starts. Then fill a table from the smallest state up.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class DynamicProgramming {
    static long stairs(int n) {                                 // one or two steps at a time
        long a = 1, b = 1;
        for (int i = 2; i <= n; i++) { long next = a + b; a = b; b = next; }
        return b;
    }
    static int fewestCoins(int[] coins, int amount) {
        int[] best = new int[amount + 1];                       // best[x] = fewest coins for x
        Arrays.fill(best, amount + 1);                          // "impossible"
        best[0] = 0;
        for (int x = 1; x <= amount; x++)
            for (int c : coins) if (c <= x) best[x] = Math.min(best[x], best[x - c] + 1);
        return best[amount] > amount ? -1 : best[amount];
    }
    static String commonSubsequence(String a, String b) {
        int[][] length = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                length[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? length[i - 1][j - 1] + 1 : Math.max(length[i - 1][j], length[i][j - 1]);
        StringBuilder out = new StringBuilder();                // walk back to get the text itself
        for (int i = a.length(), j = b.length(); i > 0 && j > 0; ) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) { out.append(a.charAt(i - 1)); i--; j--; }
            else if (length[i - 1][j] >= length[i][j - 1]) i--; else j--;
        }
        return out.reverse().toString();
    }

    public static void main(String[] args) {
        System.out.println(stairs(4) + " " + stairs(50));
        System.out.println(fewestCoins(new int[] {1, 3, 4}, 6) + " " + fewestCoins(new int[] {5}, 3));
        System.out.println(commonSubsequence("backend", "blackened"));
    }
}
```

```output
5 20365011074
2 -1
backend
```

**Why not simply take the largest coin?** For 6 with the coins 1, 3 and 4, that gives 4 + 1 + 1, three coins. The best is 3 + 3.

**How to find a solution, step by step**

1. What does one entry of the table mean? Write the sentence down.
2. Which smaller entries does it depend on? This is the formula.
3. What are the starting values?
4. In which order must you fill it?
5. Do you need the whole table, or only the last row?

| Way | Direction | Remark |
|---|---|---|
| Memoization | From the top, recursion plus a map | Close to the first idea, but needs the stack |
| Table | From the bottom, loops | Faster, no overflow of the stack |

**How to recognize it:** "in how many ways", "the smallest or largest…", "is it possible", and choices that influence later ones.

**Other well-known ones:** knapsack (best value with a weight limit), edit distance between two words, and the longest rising sequence.

</details>

## Likely follow-ups

- **How does it differ from divide and conquer?** There, the parts are independent, as in merge sort. Here they overlap, so storing results pays off.
- **What's the complexity?** Number of states × work for each. For the common subsequence: O(n · m).

## Common trap

Starting with the table. First write the simple recursion. If it calculates the same thing several times, add the memory.
