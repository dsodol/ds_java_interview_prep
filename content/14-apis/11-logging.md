---
id: logging
title: How should a Java application write logs?
level: medium
java: all versions
---

## Short answer

Use SLF4J in your code and Logback or Log4j 2 behind it. Pass values as parameters, `log.info("Order {} paid", id)`, and exceptions as the last argument. Choose the level with care, add a request ID, and never log passwords or personal data.

<details>
<summary><strong>Deep dive</strong></summary>

```
private static final Logger log = LoggerFactory.getLogger(OrderService.class);

log.info("Order {} paid, {} cents", order.id(), order.cents());
log.error("Couldn't send invoice for order {}", order.id(), exception);   // with stack trace
```

| Level | For |
|---|---|
| `ERROR` | Something failed and someone should look at it |
| `WARN` | Unexpected, but handled |
| `INFO` | Important events: started, order placed |
| `DEBUG` | Details for finding errors |
| `TRACE` | Everything |

**Why `{}` and not `+`?** The text is only put together if the level is on. `log.debug("state " + expensive())` does the work even when nothing is written.

**Why a facade such as SLF4J?** Libraries use different logging systems. With SLF4J in the middle, all messages go to the same place, and you can change the system behind it.

**MDC** (mapped diagnostic context) adds values such as the request ID to every line of a thread. It's a `ThreadLocal`, so it must be cleared, and it doesn't carry over to other threads by itself.

**In production,** write structured logs, usually JSON, to standard output. The platform collects them. Then you can search for `orderId=17` across all services.

</details>

## Likely follow-ups

- **What was Log4Shell?** In December 2021, Log4j 2 evaluated text inside log messages and loaded code from the internet. Anyone who could get a text into the log could take over the server. The lesson: keep libraries up to date, and treat input as untrusted everywhere.
- **How can you change a level without a restart?** In Spring Boot, with the actuator endpoint `/actuator/loggers`.

## Common trap

Logging an exception and throwing it again. The same error then appears several times.
