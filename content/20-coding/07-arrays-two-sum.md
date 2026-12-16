---
id: arrays-two-sum
title: Find two numbers that add up to a target
level: easy
java: all versions
---

## Short answer

Go through the array once and store each number with its position in a map. For each number, check whether the missing part, target minus number, is already there. O(n) time and memory. If the array is sorted, two pointers need no extra memory.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class TwoSum {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer other = seen.get(target - a[i]);
            if (other != null) return new int[] {other, i};
            seen.put(a[i], i);                                  // only now, so a number isn't paired with itself
        }
        return new int[0];
    }
    static List<List<Integer>> threeSumZero(int[] a) {
        Arrays.sort(a);
        List<List<Integer>> result = new ArrayList<>();
        for (int i = 0; i < a.length - 2; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            int l = i + 1, r = a.length - 1;
            while (l < r) {
                int sum = a[i] + a[l] + a[r];
                if (sum < 0) l++;
                else if (sum > 0) r--;
                else {
                    result.add(List.of(a[i], a[l], a[r]));
                    do l++; while (l < r && a[l] == a[l - 1]);   // skip equal values
                    r--;
                }
            }
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[] {2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(twoSum(new int[] {3, 3}, 6)) + " " + twoSum(new int[] {3, 4}, 6).length);
        System.out.println(threeSumZero(new int[] {-1, 0, 1, 2, -1, -4}));
    }
}
```

```output
[0, 1]
[0, 1] 0
[[-1, -1, 2], [-1, 0, 1]]
```

| Way | Time | Memory |
|---|---|---|
| Two loops | O(n²) | O(1) |
| Map | O(n) | O(n) |
| Sort and two pointers | O(n log n) | Little, but the positions are lost |

**Two pointers on a sorted array:** if the sum is too small, move the left one, if it's too large, the right one.

**Questions to ask:** are there several solutions? May a number be used twice? What should be returned if there's none?

</details>

## Likely follow-ups

- **How do you find the pair with the smallest difference?** Sort, and compare neighbors.
- **Can the sum overflow?** Yes, with large `int` values. Use `long`.

## Common trap

Filling the map completely first, and then searching. For the target 6, a single 3 would find itself.
