---
id: arrays-basics
title: What is the difference between an array and an ArrayList?
level: easy
java: all versions
---

## Short answer

An array has a fixed length and can hold primitives. An `ArrayList` grows as needed, holds only objects, and has many useful methods. An array is an object itself, so it lives on the heap, and its elements start with default values.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class ArraysBasics {
    public static void main(String[] args) {
        int[] numbers = {3, 1, 2};
        System.out.println(Arrays.toString(numbers));          // println(numbers) prints something like [I@1b6d3586

        int[] copy = Arrays.copyOf(numbers, 5);
        Arrays.sort(numbers);
        System.out.println(Arrays.toString(copy) + " " + Arrays.toString(numbers));

        int[][] triangle = {{1}, {1, 1}, {1, 2, 1}};           // rows of different length: a jagged array
        System.out.println(Arrays.deepToString(triangle) + " " + triangle[2].length);

        System.out.println(Arrays.equals(new int[] {1}, new int[] {1}) + " " + new int[] {1}.equals(new int[] {1}));

        String[] words = {"b", "a"};
        List<String> list = new ArrayList<>(Arrays.asList(words));
        list.add("c");
        System.out.println(list.toArray(new String[0]).length);
    }
}
```

```output
[3, 1, 2]
[3, 1, 2, 0, 0] [1, 2, 3]
[[1], [1, 1], [1, 2, 1]] 3
true false
3
```

| | Array | `ArrayList` |
|---|---|---|
| Length | Fixed, `length` | Grows, `size()` |
| Primitives | Yes | No, only boxed |
| Type check | At run time | When compiling |
| Several dimensions | `int[][]` | Lists in lists |

**Declaring:** `int[] a` and `int a[]` mean the same. The first is usual. For several dimensions, only the first size is required: `new int[3][]`.

**Why does an index start at 0?** It's the distance from the start: element `i` is at *start + i × size*.

</details>

## Likely follow-ups

- **How do you copy an array?** `Arrays.copyOf`, `clone()` or `System.arraycopy`. All of them copy references, not the objects behind them.
- **What does a negative size do?** It compiles and throws a `NegativeArraySizeException`.
- **What does `volatile int[]` protect?** Only the reference to the array, not the elements.

## Common trap

Mixing up `length` (array), `length()` (string) and `size()` (collection).
