---
id: strings-substrings
title: Find the longest substring without repetition and the longest palindrome
level: medium
java: all versions
---

## Short answer

For the first, use a sliding window: move the right end forward, and if a character repeats, move the left end behind its last position. O(n). For the palindrome, start at each center and expand to both sides. O(n²) time without extra memory.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class Substrings {
    static String longestWithoutRepetition(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int start = 0, bestStart = 0, best = 0;
        for (int end = 0; end < s.length(); end++) {
            Integer before = last.put(s.charAt(end), end);
            if (before != null && before >= start) start = before + 1;       // jump behind the repetition
            if (end - start + 1 > best) { best = end - start + 1; bestStart = start; }
        }
        return s.substring(bestStart, bestStart + best);
    }
    static String longestPalindrome(String s) {
        String best = "";
        for (int center = 0; center < s.length(); center++)
            for (int right = center; right <= center + 1; right++) {        // odd and even length
                int l = center, r = right;
                while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
                if (r - l - 1 > best.length()) best = s.substring(l + 1, r);
            }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(longestWithoutRepetition("abcabcbb") + " " + longestWithoutRepetition("abba") + " [" + longestWithoutRepetition("") + "]");
        System.out.println(longestPalindrome("forgeeksskeegfor") + " " + longestPalindrome("abc"));
    }
}
```

```output
abc ab []
geeksskeeg a
```

**Why `before >= start`?** In `abba`, the second `a` was last seen at position 0, but the window has already moved past it. Without the check, the window would jump back.

**Recognize a sliding window** by words such as "longest", "shortest" or "at most k" together with "substring" or "subarray".

**Common prefix of several words:** sort them and compare only the first with the last.

</details>

## Likely follow-ups

- **Is there a faster way for palindromes?** Manacher's algorithm needs O(n). Knowing the name is enough.
- **How do you check whether brackets are balanced?** With a stack: push opening ones, and compare when closing.

## Common trap

Checking every substring: there are O(n²) of them, and each check takes O(n). Together that's O(n³).
