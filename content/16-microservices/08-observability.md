---
id: observability
title: How do you monitor a distributed system?
level: medium
java: any
---

## Short answer

With three kinds of data: metrics show that something is wrong, traces show where, and logs show why. A trace ID goes with the request through all services and connects everything. OpenTelemetry is the standard for collecting it.

<details>
<summary><strong>Deep dive</strong></summary>

| | Answers | Tools |
|---|---|---|
| Metrics | How many, how fast, how often wrong? | Micrometer, Prometheus, Grafana |
| Traces | Which service took the time? | OpenTelemetry, Jaeger, Tempo |
| Logs | What exactly happened? | Loki, Elasticsearch |

**A trace** consists of *spans*. Each is one piece of work with a start and an end:

```
GET /checkout                    820 ms
├── orders: save                  40 ms
├── payments: charge             700 ms   ← here
│   └── HTTP bank.example        680 ms
└── kafka: publish                10 ms
```

The ID travels in the `traceparent` header. Spring Boot passes it on by itself in HTTP calls and messages, and puts it into the logs.

**What to measure**

- For services: *rate, errors, duration* (RED).
- For resources such as CPU and connection pools: *utilization, saturation, errors* (USE).

**Good alerts** tell you about something users notice, such as "more than 1% of orders fail", and not "CPU at 80%". Each should need someone to act. Otherwise people stop looking.

**SLI, SLO, SLA:** what you measure, the goal you set yourself, and what you promise to customers.

</details>

## Likely follow-ups

- **Do you store every trace?** Usually only a part, such as 10%, plus all the ones with errors. That's called *sampling*.
- **What shouldn't be a label of a metric?** The user ID or order ID. Each value creates a new time series and fills up the memory.

## Common trap

Looking only at averages. They hide that one in a hundred users waits ten seconds.
