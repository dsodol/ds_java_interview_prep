---
id: scenario-slow-endpoint
title: An endpoint has become slow. How do you find out why?
level: medium
java: any
---

## Short answer

First find out what changed and who's affected: all requests or some, since when, after which release? Then see where the time goes, with tracing or a profile. Usually it's the database, another service, or waiting for a free thread or connection. Change one thing and measure again.

<details>
<summary><strong>Deep dive</strong></summary>

**Step by step**

1. **How bad is it?** Look at the percentiles, not the average. If the median is fine and the 99th percentile is bad, only some requests are affected. What do they have in common?
2. **What changed?** A release, the amount of data, the traffic, or a system behind yours.
3. **Where does the time go?** A trace shows it per step. Without tracing, take several thread dumps during the problem and see what the threads are waiting for.
4. **Test your guess,** fix it, and compare with the numbers from before.

| What you see | Likely cause | How to check |
|---|---|---|
| Many identical short queries | N+1 | Count the SQL statements |
| One slow query | Missing index, or much more data | `EXPLAIN ANALYZE` |
| Threads waiting for a connection | The pool is too small, or transactions are too long | Metrics of the connection pool |
| Waiting in a socket read | Another service is slow | Trace, timeouts |
| High CPU | Expensive code | A profile with Flight Recorder |
| Regular short peaks | Garbage collection | GC log |
| Slow only after a restart | Cold caches, JIT warm-up | Compare over time |

**If users are suffering right now,** help them first: roll back the last release, turn off the feature, or add instances. Find the cause afterwards. But save a thread dump and a recording *before* you restart. Otherwise the evidence is gone.

</details>

## Likely follow-ups

- **When is a cache the right answer?** When the same expensive result is needed often and may be a little old. Not as a replacement for a missing index.
- **How do you make sure it doesn't come back?** With an alert on the percentile, a load test, or a test that counts queries.
- **Throughput or latency?** *Latency* is how long one request takes, *throughput* how many are finished per second. You can improve one and make the other worse, for example with larger batches.

## Common trap

Suggesting a solution right away: "I'd add Redis." The question tests whether you measure first.
