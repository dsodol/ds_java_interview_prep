---
id: regex
title: How do you use regular expressions in Java?
level: medium
java: all versions
---

## Short answer

Compile the expression once with `Pattern.compile`, then create a `Matcher` for each text. `matches()` checks the whole text, `find()` looks for the next hit. Parentheses form groups, which you can name.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.regex.*;

public class Regex {
    static final Pattern DATE = Pattern.compile("(?<year>\\d{4})-(?<month>\\d{2})");
    static final Pattern PASSWORD = Pattern.compile("(?=.*\\d)(?=.*[A-Z]).{8,}");

    public static void main(String[] args) {
        Matcher m = DATE.matcher("from 2025-11 to 2026-02");
        while (m.find()) System.out.print(m.group("month") + "/" + m.group("year") + " ");
        System.out.println(DATE.matcher("from 2025-11").matches());

        System.out.println("<b>one</b><b>two</b>".replaceAll("<b>.*</b>", "X") + " "
                + "<b>one</b><b>two</b>".replaceAll("<b>.*?</b>", "X"));
        System.out.println("Ada Lovelace".replaceAll("(\\w+) (\\w+)", "$2, $1"));
        System.out.println(PASSWORD.matcher("Secret123").matches() + " " + PASSWORD.matcher("secret").matches());
        System.out.println(Pattern.compile("\\s+").splitAsStream("a  b c").toList() + " " + "a+b".split(Pattern.quote("+")).length);
    }
}
```

```output
11/2025 02/2026 false
X XX
Lovelace, Ada
true false
[a, b, c] 2
```

| Part | Meaning |
|---|---|
| `\\d`, `\\w`, `\\s` | Digit, word character, space |
| `*`, `+`, `?`, `{2,5}` | How often |
| `*?`, `+?` | As little as possible (*lazy*) |
| `(?<name>...)` | Named group |
| `(?=...)` | Must follow, but isn't part of the hit |
| `^`, `$`, `\\b` | Start, end, word boundary |

**`Pattern` can be shared between threads, `Matcher` can't.** `String.matches` compiles the expression on each call. In a loop, that's slow.

**Know the limits.** Don't parse HTML or JSON with it. To check an email address, look for an `@` and send a message. Nested repetition such as `(a+)+` can keep a CPU core busy for minutes.

</details>

## Likely follow-ups

- **Why the double backslashes?** `\d` is for the regular expression, and Java strings need `\\` for one backslash.
- **What's the difference between `matches`, `find` and `lookingAt`?** The whole text, anywhere, or from the start.

## Common trap

Using `matches()` to search within a text. It must fit the whole text.
