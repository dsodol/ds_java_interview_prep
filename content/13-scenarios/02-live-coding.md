---
id: live-coding
title: How should you approach a live coding task?
level: easy
java: any
---

## Short answer

Repeat the task in your own words and ask about special cases. Say a simple solution and its cost first, then improve it. Write clean code while you talk, go through it with an example, and name the final time and memory cost.

<details>
<summary><strong>Deep dive</strong></summary>

**An example:** "Find the length of the longest part of a string without repeated characters."

1. **Ask:** can it be empty? Do upper and lower case count as different? How long can it be?
2. **Give an example:** `"abcabcbb"` has `abc`, so 3.
3. **Simple solution:** check every part of the string. O(n³), or O(n²) with a set.
4. **Better idea:** keep a window without repeats. When a character comes again, move the start behind its last position. O(n).

```java
import java.util.HashMap;
import java.util.Map;

public class LiveCoding {
    static int longestUnique(String text) {
        Map<Character, Integer> lastSeen = new HashMap<>();
        int best = 0, start = 0;
        for (int end = 0; end < text.length(); end++) {
            Integer previous = lastSeen.put(text.charAt(end), end);
            if (previous != null && previous >= start) start = previous + 1;
            best = Math.max(best, end - start + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        for (String s : new String[] {"abcabcbb", "", "bbbb", "abba"}) System.out.println("\"" + s + "\" " + longestUnique(s));
    }
}
```

```output
"abcabcbb" 3
"" 0
"bbbb" 1
"abba" 2
```

5. **Test it out loud.** `abba` is the interesting one: the second `a` was last seen *before* the window, so the check `previous >= start` is needed.

**Patterns that solve many tasks**

| Pattern | Typical tasks |
|---|---|
| Hash map | Find two numbers with a given sum, count things |
| Two pointers, sliding window | Parts of strings and sorted arrays |
| Stack | Brackets, next larger element |
| Heap | The k largest, merging sorted lists |
| Breadth-first search | Shortest path in a grid |
| Binary search | Sorted data, or "what's the smallest value that works?" |

</details>

## Likely follow-ups

- **What if you're stuck?** Say what you're thinking and what doesn't work yet. Solve a smaller version first. A hint isn't a failure. How you use it counts.
- **How much do they expect?** Often a correct, simple solution with clear reasoning beats a clever one that isn't finished.

## Common trap

Starting to type at once and being silent. The interviewer can only judge what they see and hear.
