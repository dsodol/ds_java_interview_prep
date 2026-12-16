---
id: spring-boot
title: What does Spring Boot add to Spring?
level: easy
java: all versions
---

## Short answer

Spring gives you the container, web, data and transaction support, but you have to set it up. Spring Boot sets it up for you: auto-configuration, starter dependencies that fit together, a built-in server, and features for production such as health checks.

<details>
<summary><strong>Deep dive</strong></summary>

| Without Boot | With Boot |
|---|---|
| Choose versions of 20 libraries that fit together | One starter, such as `spring-boot-starter-webmvc` (`-web` before Boot 4) |
| Configure the server, JSON, data source and transactions | Auto-configuration with sensible defaults |
| Build a WAR and install it on a server | A JAR with everything: `java -jar app.jar` |
| Your own health checks and metrics | Actuator |

**`@SpringBootApplication`** stands for three annotations:

- `@SpringBootConfiguration`: this class may contain `@Bean` methods
- `@EnableAutoConfiguration`: configure what's on the class path
- `@ComponentScan`: look for components in this package and those below it

**You keep control.** If you define a bean yourself, Boot's default steps back. Simple settings go into `application.yml`.

**What Boot is not:** it doesn't generate code, and it isn't a replacement for Spring. Underneath, it's the same framework.

</details>

## Likely follow-ups

- **Why does Spring not find my component?** Most likely it's in a package that isn't below the main class. Put the main class in the top package.
- **What version should you know?** Spring Boot 4 with Spring Framework 7 is current. Many companies still use version 3, which needs at least Java 17 and uses the `jakarta.*` packages instead of `javax.*`.
- **What other Java frameworks are there?** Quarkus and Micronaut do much of their work at build time, so they start fast and need little memory. Jakarta EE is the standard behind many of them.

## Common trap

"Spring Boot is for microservices." It works just as well for one large application.
