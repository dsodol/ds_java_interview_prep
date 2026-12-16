---
id: testing-microservices
title: How do you test microservices?
level: medium
java: any
---

## Short answer

Mostly each service alone, with its real database in a container and simulated neighbors. Contract tests make sure that the simulation matches reality. Only a few end-to-end tests check the most important paths, because they're slow and break easily.

<details>
<summary><strong>Deep dive</strong></summary>

| Test | Checks | How many |
|---|---|---|
| Unit | Logic | Many |
| Service | One service with database and messages (Testcontainers), neighbors with WireMock | Many |
| Contract | Does my idea of the neighbor match the neighbor? | One set for each connection |
| End-to-end | Does the main path work? | Few |
| Load | Is it fast enough? With k6, Gatling or JMeter | Before large changes |

**How contract tests work,** for example with Pact:

1. The *consumer* writes down what it expects: "for `GET /stock/17`, I get a number in the field `count`."
2. From this, a simulated provider is created for its own tests.
3. The same file is run against the *real* provider in its build.
4. If the provider removes `count`, its build fails, before anything is released.

It only checks what's really used. The provider can change everything else.

**Test errors too:** what does the service do if the neighbor is slow, answers 500 or sends nonsense? With WireMock, that's one line.

**In production, testing goes on:** release to 5% of users first (*canary*), watch the error rate, and go back automatically if it gets worse. Feature flags help.

**Other tools people ask about:** Cucumber describes tests in sentences ("Given, When, Then"). REST Assured makes HTTP tests readable. TestNG is an alternative to JUnit. Selenium and Playwright control a browser.

</details>

## Likely follow-ups

- **Do you need a shared test environment?** Better to be able to test without one. Shared ones are often broken, and nobody feels responsible.
- **How do you test asynchronous processes?** Send the message and wait with Awaitility until the result appears.

## Common trap

Starting all 30 services for each test. It takes long, fails for reasons that have nothing to do with the change, and people stop trusting it.
