---
id: javadoc
title: How do you document Java code?
level: easy
java: all versions, Markdown from 23
---

## Short answer

With Javadoc comments, `/** ... */`, above public classes and methods. Explain *what* a method promises, its special cases and exceptions, not how it works inside. The `javadoc` tool turns them into web pages. Since Java 23, you can write them in Markdown with `///`.

<details>
<summary><strong>Deep dive</strong></summary>

```
/**
 * Returns the price including tax.
 *
 * @param net the price without tax, not negative
 * @return the price, rounded to cents
 * @throws IllegalArgumentException if {@code net} is negative
 * @see TaxRates
 */
public BigDecimal gross(BigDecimal net) { ... }

/// The same in Markdown:
/// Returns the price **including tax**. See [TaxRates].
```

| Tag | For |
|---|---|
| `@param`, `@return`, `@throws` | The contract of a method |
| `{@link Type}` | A link in the text |
| `{@code ...}` | Text as code |
| `{@snippet ...}` | An example, since Java 18. It can come from a real, tested file |
| `@deprecated` | What to use instead |

**What to write**

- Public interfaces and everything others use: yes.
- `/** Gets the name. */ getName()`: no. It says nothing new.
- *Why* something unusual is done: yes, as an ordinary comment in the code.

**Create the pages:** `javadoc -d docs -sourcepath src -subpackages com.shop`, or `mvn javadoc:javadoc`.

**For larger decisions,** short notes in the repository help: what did we decide, why, and what were the alternatives? They're called *architecture decision records*.

</details>

## Likely follow-ups

- **How do you keep documentation up to date?** Put it next to the code and change both in the same commit. Examples should be run as tests.
- **What replaces comments best?** Good names and tests that show how something is used.

## Common trap

Commented-out code. Version control remembers it, so delete it.
