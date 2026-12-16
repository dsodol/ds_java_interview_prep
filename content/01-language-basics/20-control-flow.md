---
id: control-flow
title: How do break, continue and labels work in loops?
level: easy
java: all versions
---

## Short answer

`break` ends the innermost loop or `switch`. `continue` skips to the next round. With a label, both can refer to an outer loop. A `do`-`while` loop runs at least once, because it checks the condition at the end.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ControlFlow {
    public static void main(String[] args) {
        int[][] grid = {{1, 2, 3}, {4, -1, 6}, {7, 8, 9}};

        search:
        for (int row = 0; row < grid.length; row++) {
            for (int value : grid[row]) {
                if (value < 0) {
                    System.out.println("found in row " + row);
                    break search;                  // leaves both loops
                }
            }
        }

        StringBuilder odd = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            if (i % 2 == 0) continue;
            odd.append(i);
        }
        System.out.println(odd);

        int n = 10;
        do { n++; } while (n < 5);
        System.out.println(n);
    }
}
```

```output
found in row 1
1357
11
```

| Loop | Use it when |
|---|---|
| `for (T x : list)` | You need every element. The usual choice |
| `for (int i = ...)` | You need the index, or go in steps or backwards |
| `while` | You don't know how often |
| `do ... while` | It must run at least once, such as a menu |

**Labels are rare.** A method of its own with `return` is usually easier to read.

**Endless loops:** `while (true)` and `for (;;)` are the same. The compiler knows that code after them can't be reached, and reports an error, unless there's a `break`.

</details>

## Likely follow-ups

- **Can you change a list in a for-each loop?** No, that fails with a `ConcurrentModificationException`. Use `removeIf`.
- **What does assigning to the loop variable do, as in `for (String s : list) s = "x"`?** Nothing to the list. `s` is a copy of the reference.
- **How do you print a pyramid of stars?** With `repeat`: for row `i` of `n`, print `" ".repeat(n - i) + "*".repeat(2 * i - 1)`.

## Common trap

A semicolon after the loop: `for (int i = 0; i < 3; i++);`. The body is then empty, and the block below runs once.
