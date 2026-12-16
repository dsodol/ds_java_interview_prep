---
id: matrix-exercises
title: Rotate a matrix, read it in a spiral, and multiply two
level: medium
java: all versions
---

## Short answer

To rotate by 90 degrees, swap rows and columns (transpose) and then reverse each row. For a spiral, keep four borders and move them inward. Multiplying takes three loops: each result is a row times a column.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class MatrixExercises {
    static void rotate(int[][] m) {                                 // square, in place, clockwise
        int n = m.length;
        for (int r = 0; r < n; r++) for (int c = r + 1; c < n; c++) { int t = m[r][c]; m[r][c] = m[c][r]; m[c][r] = t; }
        for (int[] row : m) for (int i = 0, j = n - 1; i < j; i++, j--) { int t = row[i]; row[i] = row[j]; row[j] = t; }
    }
    static List<Integer> spiral(int[][] m) {
        List<Integer> out = new ArrayList<>();
        int top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.add(m[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.add(m[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) out.add(m[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) out.add(m[r][left]); left++; }
        }
        return out;
    }
    static int[][] multiply(int[][] a, int[][] b) {                  // columns of a == rows of b
        int[][] result = new int[a.length][b[0].length];
        for (int r = 0; r < a.length; r++)
            for (int k = 0; k < b.length; k++)
                for (int c = 0; c < b[0].length; c++) result[r][c] += a[r][k] * b[k][c];
        return result;
    }

    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        System.out.println(spiral(m));
        rotate(m);
        System.out.println(Arrays.deepToString(m));
        System.out.println(Arrays.deepToString(multiply(new int[][] {{1, 2}, {3, 4}}, new int[][] {{5, 6}, {7, 8}})));
        System.out.println(spiral(new int[][] {{1, 2, 3}}));
    }
}
```

```output
[1, 2, 3, 6, 9, 8, 7, 4, 5]
[[7, 4, 1], [8, 5, 2], [9, 6, 3]]
[[19, 22], [43, 50]]
[1, 2, 3]
```

**Why the two `if`s in the spiral?** With a single row or column, it would otherwise be read twice, forward and back.

**Why the order `r, k, c` when multiplying?** It goes through memory row by row. With large matrices, that's several times faster than `r, c, k`, because the processor loads neighbors together.

**Searching a matrix whose rows and columns are sorted:** start at the top right. If the value there is too large, go left, if it's too small, go down. O(rows + columns).

</details>

## Likely follow-ups

- **How do you add two matrices?** Element by element. Both must have the same size.
- **How do you rotate the other way?** Transpose first, and then reverse the order of the rows.

## Common trap

Running the inner loop of the transposition from 0. Then everything is swapped twice, and nothing has changed.
