---
id: binary-search
title: Implement binary search, also in a rotated array
level: medium
java: all versions
---

## Short answer

Look at the middle and throw away the half that can't contain the value. O(log n), but only if it's sorted. In a rotated array, at least one half is still sorted. Check whether the value lies there.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class BinarySearch {
    static int search(int[] a, int x) {
        int low = 0, high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;                  // (low + high) / 2 can overflow
            if (a[mid] == x) return mid;
            if (a[mid] < x) low = mid + 1; else high = mid - 1;
        }
        return -1;
    }
    static int firstPosition(int[] a, int x) {                 // the first one, if there are several
        int low = 0, high = a.length;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (a[mid] < x) low = mid + 1; else high = mid;
        }
        return low < a.length && a[low] == x ? low : -1;
    }
    static int searchRotated(int[] a, int x) {
        int low = 0, high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (a[mid] == x) return mid;
            if (a[low] <= a[mid]) {                            // left half is sorted
                if (a[low] <= x && x < a[mid]) high = mid - 1; else low = mid + 1;
            } else {                                           // right half is sorted
                if (a[mid] < x && x <= a[high]) low = mid + 1; else high = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(search(new int[] {1, 3, 5, 7, 9}, 7) + " " + search(new int[] {1, 3}, 2) + " " + search(new int[0], 1));
        System.out.println(firstPosition(new int[] {1, 2, 2, 2, 3}, 2));
        System.out.println(searchRotated(new int[] {4, 5, 6, 7, 0, 1, 2}, 0) + " " + searchRotated(new int[] {4, 5, 6, 7, 0, 1, 2}, 3));
    }
}
```

```output
3 -1 -1
1
4 -1
```

**The three places where mistakes happen**

| Place | Right |
|---|---|
| Condition | `low <= high` if `high` is a valid position, `low < high` if it's one behind |
| Middle | `low + (high - low) / 2` |
| Next step | `mid + 1` or `mid - 1`, otherwise it can loop forever |

**In the JDK:** `Arrays.binarySearch` and `Collections.binarySearch`. If the value is missing, they return `-(insertion point) - 1`.

**You can also search for an answer,** not only in arrays: "what's the smallest speed that's enough?" works whenever all values above a limit are right and all below are wrong.

</details>

## Likely follow-ups

- **How do you find a peak in O(log n)?** Compare the middle with its right neighbor, and go where it's rising.
- **How does it work on a `LinkedList`?** It doesn't pay off. Reaching the middle already takes O(n).

## Common trap

Using it on unsorted data. There's no error, just a wrong answer.
