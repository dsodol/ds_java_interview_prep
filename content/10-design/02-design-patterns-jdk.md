---
id: design-patterns-jdk
title: Which design patterns do you know from the JDK and Spring?
level: easy
java: all versions
---

## Short answer

Iterator in collections, Decorator in `BufferedReader`, Strategy in `Comparator`, Builder in `HttpRequest`, Factory Method in `List.of`, and Adapter in `Arrays.asList`. Spring uses Singleton for beans, Proxy for transactions and Template Method in `JdbcTemplate`.

<details>
<summary><strong>Deep dive</strong></summary>

| Pattern | Idea | Example |
|---|---|---|
| Strategy | Swap an algorithm | `Comparator` in `List.sort` |
| Decorator | Add behavior by wrapping | `new BufferedReader(new FileReader(...))` |
| Proxy | Control access to an object | `@Transactional` in Spring |
| Adapter | Make one interface look like another | `Arrays.asList(array)` |
| Builder | Create a complex object step by step | `HttpRequest.newBuilder()` |
| Factory method | Hide which class is created | `List.of()`, `Executors.newFixedThreadPool()` |
| Iterator | Go through elements without knowing the structure | `Iterable` |
| Observer | Inform others about events | Spring's `ApplicationEventPublisher` |
| Template method | A fixed process with steps you fill in | `AbstractList`, `JdbcTemplate` |

**Decorator or Proxy?** They look the same in code, since both wrap an object of the same interface. The purpose differs. A decorator *adds* something the caller asks for. A proxy *controls* access, and the caller usually doesn't know it's there.

**Many patterns are smaller in modern Java.** A strategy is often just a lambda. A visitor can be replaced by a sealed interface with a `switch`.

</details>

## Likely follow-ups

- **Which one is considered problematic?** Singleton in its classic form with a static `getInstance()`. It hides dependencies and makes tests depend on each other. A single instance managed by Spring doesn't have that problem.
- **Which have you used yourself?** Be ready for this, with the problem first and the pattern second.

## Common trap

Naming a pattern without the problem it solved. "We used Strategy because pricing differs by country" is worth more than ten definitions.
