---
id: arrays-exercises
title: Find a missing number, leaders, the second largest, and rotate an array
level: medium
java: all versions
---

## Short answer

These classic tasks need one pass and a good idea each. The missing number is the expected sum minus the real one. Leaders are found from right to left. For the second largest, remember two values. You rotate by reversing three times.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class ArrayExercises {
    static int missing(int[] a) {                                  // 0..n, one is missing
        int x = a.length;
        for (int i = 0; i < a.length; i++) x ^= i ^ a[i];           // XOR: no overflow
        return x;
    }
    static List<Integer> leaders(int[] a) {                        // larger than everything to their right
        Deque<Integer> result = new ArrayDeque<>();
        int max = Integer.MIN_VALUE;
        for (int i = a.length - 1; i >= 0; i--) if (a[i] > max) { max = a[i]; result.addFirst(max); }
        return List.copyOf(result);
    }
    static OptionalInt secondLargest(int[] a) {
        Integer first = null, second = null;
        for (int n : a) {
            if (first == null || n > first) { second = first; first = n; }
            else if (n < first && (second == null || n > second)) second = n;
        }
        return second == null ? OptionalInt.empty() : OptionalInt.of(second);
    }
    static void rotate(int[] a, int k) {
        k = Math.floorMod(k, a.length);
        reverse(a, 0, a.length - 1); reverse(a, 0, k - 1); reverse(a, k, a.length - 1);
    }
    static void reverse(int[] a, int i, int j) { while (i < j) { int t = a[i]; a[i++] = a[j]; a[j--] = t; } }

    static void negativesFirst(int[] a) {
        int next = 0;
        for (int i = 0; i < a.length; i++) if (a[i] < 0) { int t = a[i]; a[i] = a[next]; a[next++] = t; }
    }
    static int longestSequence(int[] a) {                           // 100,4,200,1,3,2 → 1,2,3,4
        Set<Integer> all = new HashSet<>();
        for (int n : a) all.add(n);
        int best = 0;
        for (int n : all) if (!all.contains(n - 1)) { int end = n; while (all.contains(end + 1)) end++; best = Math.max(best, end - n + 1); }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(missing(new int[] {3, 0, 1}) + " " + leaders(new int[] {16, 17, 4, 3, 5, 2}));
        System.out.println(secondLargest(new int[] {5, 9, 9, 7}) + " " + secondLargest(new int[] {4, 4}));
        int[] a = {1, 2, 3, 4, 5}; rotate(a, 2); System.out.println(Arrays.toString(a));
        int[] b = {3, -1, 4, -2}; negativesFirst(b); System.out.println(Arrays.toString(b));
        System.out.println(longestSequence(new int[] {100, 4, 200, 1, 3, 2}));
    }
}
```

```output
2 [17, 5, 2]
OptionalInt[7] OptionalInt.empty
[4, 5, 1, 2, 3]
[-1, -2, 4, 3]
4
```

| Idea | Solves |
|---|---|
| From right to left | Leaders, "next larger element" |
| Two positions, one for reading, one for writing | Moving zeros, removing values |
| A set and starting only at the beginning of a run | Longest sequence, in O(n) |
| Reversing | Rotating without extra memory |

**How do you merge two sorted arrays?** With one position in each. Always take the smaller one. If the first array has room at the end, fill it from behind.

</details>

## Likely follow-ups

- **How do you shuffle an array fairly?** Fisher-Yates: from the end, swap each element with a random one from the part up to it. `Collections.shuffle` does that.
- **How do you find the most frequent element if it fills more than half?** Boyer-Moore: one candidate and one counter. O(1) memory.

## Common trap

In the task "second largest", forgetting that the largest can appear twice.
