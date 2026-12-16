---
id: exception-best-practices
title: What are common mistakes in exception handling?
level: medium
java: all versions
---

## Short answer

Empty `catch` blocks, catching too broadly, logging and rethrowing the same exception, and dropping the cause when wrapping. Handle an exception where you can do something about it. Otherwise let it go up.

<details>
<summary><strong>Deep dive</strong></summary>

| Mistake | What goes wrong | Better |
|---|---|---|
| `catch (Exception e) {}` | The failure disappears | Handle it, or don't catch it |
| `throw new MyException(e.getMessage())` | The cause and its stack trace are lost | `new MyException("...", e)` |
| Log, then rethrow | The same error fills the log several times | Do one or the other |
| `log.error("failed: " + e)` | No stack trace | `log.error("Import failed", e)` |
| Catching `Exception` around 50 lines | Hides bugs such as `NullPointerException` | Catch the specific type around the risky call |
| Catching `InterruptedException` and going on | The thread can't be stopped | Call `Thread.currentThread().interrupt()` or rethrow |

**Where to handle things:** usually at a boundary, such as the HTTP layer, a message consumer or a scheduled job. Code in the middle can clean up with `try`-with-resources and let the exception pass.

**Fail early:** check arguments at the start of a method. `Objects.requireNonNull(user, "user")` gives a clear error at the source, instead of a confusing one three calls later.

</details>

## Likely follow-ups

- **When is it fine to ignore an exception?** Rarely, for example when a best-effort cleanup fails. Name the variable `ignored` and say why in a comment. Since Java 22 you can write `catch (NumberFormatException _)`.
- **What is a helpful `NullPointerException`?** Since Java 14, the message says what was `null`, such as `because the return value of "User.address()" is null`.

## Common trap

Presenting "I wrap everything in try/catch" as careful programming. It usually means errors get hidden.
