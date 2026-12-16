---
id: string-length-unicode
title: Why can length() return 2 for a string that shows one character?
level: hard
java: all versions
---

## Short answer

`length()` counts 16-bit `char` units, not the characters a person sees. Emoji and some other characters need two units, called a *surrogate pair*. Some visible characters are even made of several code points.

<details>
<summary><strong>Deep dive</strong></summary>

There are three different things you might want to count:

- **`char` units**: what `length()`, `charAt()` and `substring()` use.
- **Code points**: the numbers Unicode assigns, such as U+1F600. Anything above U+FFFF takes two `char` units.
- **What the reader sees**: one visible symbol can combine several code points, such as a letter plus an accent.

```java
import java.text.Normalizer;

public class StringLengthUnicode {
    public static void main(String[] args) {
        String emoji = "😀";           // one smiley, U+1F600
        System.out.println(emoji.length());
        System.out.println(emoji.codePointCount(0, emoji.length()));
        System.out.println(Character.isLetter(emoji.charAt(0)));

        String single = "é";                // e with accent, one code point
        String combined = "é";             // e followed by a combining accent
        System.out.println(single.equals(combined));
        System.out.println(Normalizer.normalize(combined, Normalizer.Form.NFC).equals(single));
    }
}
```

```output
2
1
false
false
true
```

**Where this causes bugs**

- `substring` can cut a surrogate pair in half and leave a broken character.
- A database limit of 10 characters may not match `length() <= 10`.
- Two strings that look identical can be unequal. Normalize user input before comparing or storing it.

**About memory:** since Java 9, the JVM stores strings that only use Latin-1 characters with one byte per character. This doesn't change what `length()` returns.

</details>

## Likely follow-ups

- **How do you loop over real characters?** Use `text.codePoints()` instead of `charAt`. For what the reader sees, use `BreakIterator.getCharacterInstance()`.
- **How do you get the size in bytes?** Use `text.getBytes(StandardCharsets.UTF_8).length`. Since Java 18, UTF-8 is the default charset, but naming it keeps the code clear.

## Common trap

"A `char` is a character." It's a 16-bit code unit, and a single emoji doesn't fit in one.
