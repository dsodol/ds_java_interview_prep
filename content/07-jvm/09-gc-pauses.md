---
id: gc-pauses
title: What is a stop-the-world pause?
level: medium
java: all versions
---

## Short answer

A moment when the JVM stops all application threads so that it can work safely, for example to move objects. Requests that arrive during that time have to wait. All collectors have such pauses. They differ in how long and how often.

<details>
<summary><strong>Deep dive</strong></summary>

**Safepoints:** a thread can stop only at certain points in the code where its state is fully known. The JVM asks all threads to stop and waits for the last one. So the total pause is the time to get there plus the time for the work.

**Pauses that aren't from garbage collection:** taking a heap dump, taking a thread dump and throwing away compiled code can also stop all threads for a moment.

**Why it matters for users:** assume one pause of 500 ms per minute. The average response time hardly changes. But every request that arrives in that half second is slow. That's why you look at the 99th percentile and not at the average.

**How to make pauses shorter**

1. Turn on the log: `-Xlog:gc*:file=gc.log:time,uptime`.
2. Create fewer objects in busy code. A profiler such as JDK Flight Recorder shows where they come from.
3. Make sure the heap isn't too small.
4. If that isn't enough and you need very short pauses, try ZGC.

</details>

## Likely follow-ups

- **What's the difference between latency and throughput here?** Latency is how long a single request waits. Throughput is the share of time that goes into your work instead of collecting. 1% of time in GC is normal. More than 5 to 10% deserves a closer look.
- **What is an allocation rate?** How much memory your code requests per second. If it doubles, young collections happen twice as often.

## Common trap

"ZGC has no pauses." It has very short ones, whose length doesn't depend on the heap size.
