---
id: strings-anagram
title: Check whether two strings are anagrams, and group anagrams
level: easy
java: all versions
---

## Short answer

Two texts are anagrams if each character appears equally often in both. Count up for the first and down for the second. At the end, all counters must be zero. To group them, use the sorted letters as the key of a map.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;
import java.util.stream.Collectors;

public class Anagram {
    static boolean anagram(String a, String b) {
        if (a.length() != b.length()) return false;
        Map<Character, Integer> count = new HashMap<>();
        for (int i = 0; i < a.length(); i++) {
            count.merge(a.charAt(i), 1, Integer::sum);
            count.merge(b.charAt(i), -1, Integer::sum);
        }
        return count.values().stream().allMatch(n -> n == 0);
    }
    static Collection<List<String>> groups(List<String> words) {
        return words.stream().collect(Collectors.groupingBy(w -> {
            char[] c = w.toCharArray();
            Arrays.sort(c);
            return new String(c);
        }, TreeMap::new, Collectors.toList())).values();
    }
    static boolean rotation(String a, String b) {              // "cdab" is a rotation of "abcd"
        return a.length() == b.length() && (a + a).contains(b);
    }

    public static void main(String[] args) {
        System.out.println(anagram("listen", "silent") + " " + anagram("aab", "abb"));
        System.out.println(groups(List.of("tea", "tan", "eat", "nat", "bat")));
        System.out.println(rotation("abcd", "cdab") + " " + rotation("abcd", "acbd"));
    }
}
```

```output
true false
[[bat], [tea, eat], [tan, nat]]
true false
```

| Way | Time |
|---|---|
| Sort both and compare | O(n log n), shortest to write |
| Count | O(n) |

If there are only small letters, an `int[26]` is faster than a map.

**Counting is the idea behind many tasks:** the most frequent character, "can this text be made from those letters?", and the first character that doesn't repeat.

</details>

## Likely follow-ups

- **What about Unicode?** `char` isn't enough for all characters. Use `s.codePoints()`.
- **How do you group faster?** With a key made of the counts, such as `"a2b1"`. That saves sorting long words.

## Common trap

Comparing only the sets of characters. `aab` and `abb` then look the same.
