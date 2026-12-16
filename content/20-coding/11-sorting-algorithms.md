---
id: sorting-algorithms
title: Explain and implement the common sorting algorithms
level: medium
java: all versions
---

## Short answer

Bubble, selection and insertion sort are simple and O(n²). Merge sort is O(n log n) in every case and stable, but needs extra memory. Quicksort is O(n log n) on average and works in place, but O(n²) at worst. Java uses a fast quicksort for primitives and TimSort for objects.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class SortingAlgorithms {
    static void bubble(int[] a) {
        boolean swapped = true;
        for (int end = a.length - 1; swapped; end--) {
            swapped = false;
            for (int i = 0; i < end; i++) if (a[i] > a[i + 1]) { swap(a, i, i + 1); swapped = true; }
        }
    }
    static void insertion(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int x = a[i], j = i - 1;
            while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
            a[j + 1] = x;
        }
    }
    static void quick(int[] a, int low, int high) {
        if (low >= high) return;
        swap(a, low + (high - low) / 2, high);                   // the middle one as the pivot
        int border = low;
        for (int i = low; i < high; i++) if (a[i] < a[high]) swap(a, i, border++);
        swap(a, border, high);
        quick(a, low, border - 1); quick(a, border + 1, high);
    }
    static int[] merge(int[] a) {
        if (a.length < 2) return a;
        int[] l = merge(Arrays.copyOfRange(a, 0, a.length / 2)), r = merge(Arrays.copyOfRange(a, a.length / 2, a.length));
        int[] out = new int[a.length];
        for (int i = 0, j = 0, k = 0; k < out.length; k++) out[k] = j == r.length || i < l.length && l[i] <= r[j] ? l[i++] : r[j++];
        return out;
    }
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) {
        int[] data = new Random(1).ints(500, 0, 100).toArray(), expected = data.clone();
        Arrays.sort(expected);
        int[] b = data.clone(), i = data.clone(), q = data.clone();
        bubble(b); insertion(i); quick(q, 0, q.length - 1);
        System.out.println(Arrays.equals(b, expected) + " " + Arrays.equals(i, expected) + " " + Arrays.equals(q, expected) + " " + Arrays.equals(merge(data), expected));
    }
}
```

```output
true true true true
```

| Algorithm | Best | Average | Worst | Memory | Stable |
|---|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No |

**Stable** means that equal elements keep their order. That matters if you sort by name first and then by city.

**The selection sort** finds the smallest element of the rest and puts it at the front.

**Why insertion sort is still used:** for small or nearly sorted parts, it's the fastest. TimSort sorts short pieces with it.

**Faster than O(n log n)?** Only without comparing. If all values are between 0 and 100, count how often each occurs (*counting sort*, O(n)).

</details>

## Likely follow-ups

- **How do you find the k largest elements?** With a small `PriorityQueue` of size k: O(n log k).
- **When does quicksort get slow?** If the pivot is always the smallest or largest. The first element as the pivot does that with sorted data.

## Common trap

Writing your own sort in real code. Use `List.sort` with a `Comparator`.
