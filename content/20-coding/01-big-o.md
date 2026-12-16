---
id: big-o
title: What does big O mean, and which complexities should you know?
level: easy
java: all versions
---

## Short answer

Big O says how the effort grows when the input grows. Constants don't count. O(1) stays the same, O(log n) hardly grows, O(n) grows in step, O(n log n) is good sorting, O(n²) gets slow from some ten thousand elements on, and O(2ⁿ) works only for tiny inputs.

<details>
<summary><strong>Deep dive</strong></summary>

| Complexity | Example | Steps for n = 1,000,000 |
|---|---|---|
| O(1) | `HashMap.get`, array access | 1 |
| O(log n) | Binary search, `TreeMap.get` | about 20 |
| O(n) | Searching a list | 1,000,000 |
| O(n log n) | `List.sort` | about 20,000,000 |
| O(n²) | Two loops inside each other | 1,000,000,000,000 |
| O(2ⁿ) | Trying all subsets | Impossible |

```java
public class BigO {
    static long steps;
    static void binary(int n)  { for (int low = 0, high = n; low < high; steps++) { high = (low + high) / 2; } }
    static void linear(int n)  { for (int i = 0; i < n; i++) steps++; }
    static void squared(int n) { for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) steps++; }

    public static void main(String[] args) {
        for (int n : new int[] {1000, 2000, 4000}) {
            steps = 0; binary(n);  long a = steps;
            steps = 0; linear(n);  long b = steps;
            steps = 0; squared(n); long c = steps;
            System.out.println(n + ": log " + a + ", linear " + b + ", squared " + c);
        }
    }
}
```

```output
1000: log 10, linear 1000, squared 499500
2000: log 11, linear 2000, squared 1999000
4000: log 12, linear 4000, squared 7998000
```

Twice the input: one step more, twice as many, four times as many.

**Memory counts too.** A `HashSet` that stores everything makes a search fast but needs O(n) space.

**How to work on a coding task in an interview**

1. Repeat the task and ask: how large? Duplicates? Empty input? Negative numbers?
2. Go through an example by hand.
3. Name the simple solution and its complexity, then improve it.
4. Write it, and talk while you do.
5. Test it with an example and with edge cases: empty, one element, all the same.

</details>

## Likely follow-ups

- **What does *amortized* O(1) mean?** A single `ArrayList.add` can be slow when the array grows. On average over many calls, it's constant.
- **Is O(n) always faster than O(n²)?** Not for small inputs. For ten elements, the simpler code may win.

## Common trap

Overlooking hidden loops. `list.contains` inside a loop is O(n²), and so is `string += x`.
