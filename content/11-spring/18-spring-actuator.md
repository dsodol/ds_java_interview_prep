---
id: spring-actuator
title: What do you need to run a Spring Boot service in production?
level: medium
java: all versions
---

## Short answer

Health checks, metrics and useful logs. Actuator provides `/actuator/health` and metrics for Prometheus. Use separate checks for liveness and readiness, shut down gracefully, set timeouts for every outgoing call, and don't expose the other endpoints to the internet.

<details>
<summary><strong>Deep dive</strong></summary>

**Liveness and readiness are different questions**

| | Question | If it fails |
|---|---|---|
| Liveness | Is the process broken for good? | Kubernetes restarts it |
| Readiness | Can it take requests right now? | It gets no traffic for a while |

**Don't check the database in the liveness probe.** If the database is down, Kubernetes would restart all instances, over and over. That doesn't help the database, and makes things worse.

**What to measure:** for each endpoint the number of requests, the errors and the duration as percentiles. For limited resources such as threads and connections, how much is in use and how long others wait for them.

**A checklist**

- Timeouts for HTTP clients and database connections. Many defaults are "wait forever".
- Retries only for calls that can be safely repeated, with increasing waits and a random part
- A circuit breaker for services that fail often, for example with Resilience4j
- Logs in a structured format, with a request ID
- Database changes with Flyway or Liquibase, not with `ddl-auto=update`
- A limit for the heap that fits the container

**Security:** by default, only `health` is available over HTTP. Endpoints such as `env` or `heapdump` can reveal passwords. Put them on an internal port.

</details>

## Likely follow-ups

- **What happens during a rolling deployment?** New instances start and report that they're ready. Then the old ones receive `SIGTERM`, finish their requests and stop. For a while, both versions use the same database, so changes to it must fit both.
- **What's a circuit breaker?** After several errors, it stops calling the service for a while and fails immediately. That protects both sides.

## Common trap

Having only "is the process running" as a health check. A service can run and still answer nothing.
