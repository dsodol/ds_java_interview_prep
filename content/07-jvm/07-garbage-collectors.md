---
id: garbage-collectors
title: Which garbage collectors does Java have, and how do you choose?
level: medium
java: 21 and later
---

## Short answer

G1 is the default and a good balance. ZGC keeps pauses under a millisecond even with huge heaps. Parallel gives the highest throughput for batch jobs. Serial is for very small applications. Start with G1 and change only if measurements give you a reason.

<details>
<summary><strong>Deep dive</strong></summary>

| Collector | Goal | Good for | Switch |
|---|---|---|---|
| G1 | Balance, adjustable pause goal | Most services | Default |
| ZGC | Pauses below 1 ms | Low latency, very large heaps | `-XX:+UseZGC` |
| Shenandoah | Short pauses | Low latency. Not in Oracle's builds | `-XX:+UseShenandoahGC` |
| Parallel | Most work done per CPU second | Batch jobs | `-XX:+UseParallelGC` |
| Serial | Smallest overhead | Small containers, command line tools | `-XX:+UseSerialGC` |

**You can have two of three:** short pauses, high throughput, low memory use. ZGC pauses are tiny because it works alongside your application, and that costs some CPU time and memory.

**The default has exceptions.** Up to Java 26, the JVM picks *Serial* instead of G1 if it sees fewer than 2 CPUs or less than about 1.8 GB of memory. Many small containers run with Serial without anyone knowing. Since Java 27, G1 is the default everywhere.

</details>

## Likely follow-ups

- **How do you find out which one is running?** With `jcmd <pid> VM.flags`, or in the first line of the log with `-Xlog:gc`.
- **What happened to CMS?** It was removed in Java 14. G1 is its replacement.
- **What has changed in ZGC?** It got generations in Java 21, and since Java 24 that's the only mode.

## Common trap

Choosing a collector before knowing what matters. Ask first: is it about response time, about total work, or about memory?
