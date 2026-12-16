---
id: anti-patterns
title: Which anti-patterns do you know?
level: medium
java: all versions
---

## Short answer

The God object that does everything, spaghetti code without structure, copy and paste instead of reuse, the golden hammer (one tool for every problem), and building things early that nobody needs yet. Many of them break a SOLID principle.

<details>
<summary><strong>Deep dive</strong></summary>

| Anti-pattern | How you recognize it | What helps |
|---|---|---|
| God object | One class knows and does everything | Split it by responsibility |
| Anemic model | Classes with only getters, and all rules in services | Move rules to the data they concern |
| Copy and paste | The same bug in five places | Pull out a method, but only when it's really the same thing |
| Golden hammer | "We always use Kafka" | Start from the problem |
| Premature optimization | Complicated code without a measurement | Measure first |
| Speculative generality | An interface with one implementation "for later" | Add it when you need it |
| Magic numbers | `if (status == 7)` | Constants or enums |
| Singleton with global state | Tests that influence each other | Dependency injection |
| Distributed monolith | Services that can only be released together | Other boundaries between them |

**Not everything on such lists is always wrong.** An anemic model is normal in many Spring applications and works well with simple rules. It becomes a problem when the same rule appears in several services.

**How to talk about it:** describe a case you've seen, what it cost the team, and how you improved it step by step while the work went on.

</details>

## Likely follow-ups

- **What is technical debt?** A shortcut that costs time later. Taken on purpose and written down, it can be right. Forgotten, it slows down everything.
- **How do you justify cleaning up to a manager?** With numbers: how often the code changes, how long changes take, how many bugs come from it.

## Common trap

Laughing about old code. Most of it made sense when it was written. Say what has changed since.
