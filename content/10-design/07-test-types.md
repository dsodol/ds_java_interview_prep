---
id: test-types
title: What is the difference between unit, integration and end-to-end tests?
level: easy
java: all versions
---

## Short answer

A unit test checks a small piece of logic alone, in milliseconds. An integration test checks that parts work together, for example your code with a real database. An end-to-end test uses the whole application like a user would. Have many of the first and few of the last.

<details>
<summary><strong>Deep dive</strong></summary>

| | Unit | Integration | End-to-end |
|---|---|---|---|
| Checks | A class or function | Several parts, with a database or HTTP | The whole system |
| Speed | Milliseconds | Seconds | Many seconds to minutes |
| When it fails | You know where | You know the area | It could be anything |
| How many | Most | Some | Few, for the most important paths |

**What each is good for**

- Unit: calculations, rules, special cases
- Integration: SQL queries, JSON formats, transactions, configuration
- End-to-end: "a customer can place an order"

**Use the real database.** With Testcontainers, a test starts the same PostgreSQL version as in production in a container. An in-memory database such as H2 understands different SQL, so a test may pass although the query fails in production.

**A good test** has a name that says what's expected, such as `rejectsOrderWhenOutOfStock`, follows the pattern *arrange, act, assert*, and doesn't depend on other tests.

</details>

## Likely follow-ups

- **How much test coverage is enough?** Coverage shows what was *not* tested. It doesn't say that the rest is checked well. Between 70 and 90% is common, and the important logic should be fully covered.
- **What do you do with a test that fails now and then?** Fix or remove it soon. Once people get used to red builds, they overlook real errors.
- **Which other testing tools should you know by name?** TestNG (an alternative to JUnit), REST Assured (readable HTTP tests), Cucumber (tests as sentences: given, when, then), JMeter and Gatling (load), and Playwright and Selenium (browser).

## Common trap

Testing getters and framework code to raise the coverage. It costs time and finds nothing.
