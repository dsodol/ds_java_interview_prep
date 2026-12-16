---
id: strings-reverse-palindrome
title: Reverse a string and check whether it's a palindrome
level: easy
java: all versions
---

## Short answer

In real code, use `new StringBuilder(s).reverse()`. By hand, move two pointers from the outside to the middle: swap to reverse, compare to check for a palindrome. Both take O(n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ReversePalindrome {
    static String reverse(String s) {
        char[] c = s.toCharArray();
        for (int i = 0, j = c.length - 1; i < j; i++, j--) { char t = c[i]; c[i] = c[j]; c[j] = t; }
        return new String(c);
    }
    static String reverseRecursive(String s) {
        return s.isEmpty() ? s : reverseRecursive(s.substring(1)) + s.charAt(0);
    }
    static boolean isPalindrome(String s) {                   // ignores spaces, signs and case
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (!Character.isLetterOrDigit(s.charAt(i))) i++;
            else if (!Character.isLetterOrDigit(s.charAt(j))) j--;
            else if (Character.toLowerCase(s.charAt(i++)) != Character.toLowerCase(s.charAt(j--))) return false;
        }
        return true;
    }
    static String reverseWords(String s) {
        var words = java.util.Arrays.asList(s.strip().split("\\s+"));
        java.util.Collections.reverse(words);
        return String.join(" ", words);
    }

    public static void main(String[] args) {
        System.out.println(reverse("interview") + " " + reverseRecursive("java"));
        System.out.println(isPalindrome("Never odd, or even!") + " " + isPalindrome("java") + " " + isPalindrome(""));
        System.out.println(reverseWords("  one two   three "));
    }
}
```

```output
weivretni avaj
true false true
three two one
```

| Version | Time | Extra memory |
|---|---|---|
| Two pointers | O(n) | O(n) for the array, because a string can't be changed |
| Recursive | O(n²), because each `substring` copies | O(n) on the stack |
| `StringBuilder` | O(n) | O(n) |

**Ask first:** do case, spaces and signs count? Is an empty text a palindrome?

**Emoji break the simple version:** they consist of two `char` values that get swapped. `StringBuilder.reverse()` handles these pairs correctly.

</details>

## Likely follow-ups

- **Can you check a number without turning it into text?** Yes: take the last digit with `% 10` and build the reversed number.
- **What if one character may be removed?** At the first difference, check both options: skip the left one or the right one.

## Common trap

Forgetting `i < j` in the inner steps. With a text of only signs, the pointers run past each other.
