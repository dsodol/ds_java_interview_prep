---
id: strings-permutations
title: Print all permutations and all subsets
level: medium
java: all versions
---

## Short answer

Use backtracking: choose an element, go on with the rest, and take the choice back. There are n! permutations and 2ⁿ subsets, so it's only possible for small inputs. To avoid repeated results with equal characters, use each character only once per position.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class Permutations {
    static void permute(char[] c, int start, List<String> out) {
        if (start == c.length) { out.add(new String(c)); return; }
        Set<Character> used = new HashSet<>();
        for (int i = start; i < c.length; i++) {
            if (!used.add(c[i])) continue;                 // the same character again at this position
            swap(c, start, i);                              // choose
            permute(c, start + 1, out);                     // go on
            swap(c, start, i);                              // take back
        }
    }
    static void swap(char[] c, int i, int j) { char t = c[i]; c[i] = c[j]; c[j] = t; }

    static void subsets(int[] a, int i, Deque<Integer> current, List<List<Integer>> out) {
        if (i == a.length) { out.add(List.copyOf(current)); return; }
        subsets(a, i + 1, current, out);                    // without a[i]
        current.addLast(a[i]);
        subsets(a, i + 1, current, out);                    // with a[i]
        current.removeLast();
    }

    public static void main(String[] args) {
        List<String> all = new ArrayList<>();
        permute("abc".toCharArray(), 0, all);
        System.out.println(all);
        List<String> repeated = new ArrayList<>();
        permute("aab".toCharArray(), 0, repeated);
        System.out.println(repeated);
        List<List<Integer>> sets = new ArrayList<>();
        subsets(new int[] {1, 2, 3}, 0, new ArrayDeque<>(), sets);
        System.out.println(sets);
    }
}
```

```output
[abc, acb, bac, bca, cba, cab]
[aab, aba, baa]
[[], [3], [2], [2, 3], [1], [1, 3], [1, 2], [1, 2, 3]]
```

**The pattern** is always the same: *choose, explore, take back*. It also solves Sudoku, the eight queens, and paths in a maze.

| n | Permutations | Subsets |
|---|---|---|
| 5 | 120 | 32 |
| 10 | 3,628,800 | 1,024 |
| 20 | 2.4 × 10¹⁸ | 1,048,576 |

**Why `List.copyOf`?** There's only one `current`, and it keeps changing. Without a copy, all results would be the same, empty list.

</details>

## Likely follow-ups

- **How do you make it faster?** Stop early if a partial choice can't lead to a result (*pruning*).
- **How do you get subsets without recursion?** Count from 0 to 2ⁿ − 1, and read each number as bits: in or out.

## Common trap

Forgetting to take the choice back. Then later branches start from the wrong state.
