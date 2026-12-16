---
id: text-processing
title: Which string methods should you know?
level: easy
java: 11 and later
---

## Short answer

`split`, `join`, `strip`, `isBlank`, `repeat`, `replace`, `substring`, `indexOf`, `chars` and `lines`, plus `formatted` for building text. Remember that `split` and `replaceAll` take regular expressions, while `replace` takes plain text.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class TextProcessing {
    public static void main(String[] args) {
        System.out.println(Arrays.toString("a, b,,c".split(",\\s*")) + " " + "1.2.3".split(".").length + " " + "1.2.3".split("\\.").length);
        System.out.println("\u2003 hi ".trim().length() + " " + "\u2003 hi ".strip().length() + " " + "  ".isBlank());
        System.out.println("a.b".replace(".", "-") + " " + "a.b".replaceAll(".", "-"));
        System.out.println("=".repeat(5) + " " + String.join("/", "x", "y") + " " + "java".substring(1, 3));
        System.out.println("%05.1f|%-6s|%,d".formatted(3.14159, "ab", 1234567));
        System.out.println(new StringBuilder("drawer").reverse() + " " + "b".compareTo("a") + " " + "apple".indexOf('z'));

        String json = """
                {
                  "name": "Ada"
                }""";
        System.out.println(json.lines().count() + " lines");

        StringTokenizer old = new StringTokenizer("a,b", ",");       // the old way
        System.out.println(old.countTokens());
    }
}
```

```output
[a, b, , c] 0 3
4 2 true
a-b ---
===== x/y av
003.1|ab    |1,234,567
reward 1 -1
3 lines
2
```

- **`"1.2.3".split(".")` is empty,** because `.` matches every character in a regular expression.
- **`strip` knows all Unicode spaces,** `trim` only the old ones.
- **Text blocks** (`"""`) came in Java 15. The position of the closing quotes decides the indentation.
- **`%,d`** uses the separators of the default language. Pass a `Locale` if the output must be the same everywhere.

**Upper and lower case depend on the language.** In Turkish, `"TITLE".toLowerCase()` doesn't give `title`. For technical texts, use `toLowerCase(Locale.ROOT)`.

</details>

## Likely follow-ups

- **What does `String` implement?** `Comparable<String>`, `CharSequence` and `Serializable`. `CharSequence` lets methods accept a `StringBuilder` too.
- **How do you compare text in the order of a language?** With a `Collator`. `compareTo` goes by character codes, so `Z` comes before `a`.
- **How do you support several languages?** Put the texts into `ResourceBundle` files, one for each `Locale`, and fill them in with `MessageFormat`. In Spring, `MessageSource` does this.

## Common trap

`"a".concat(null)` throws, while `"a" + null` gives `anull`.
