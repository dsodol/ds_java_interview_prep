---
id: startup-time
title: How can you make a Java application start faster?
level: medium
java: 24 and later
---

## Short answer

Do less at startup, then let the JVM reuse work from an earlier run. The AOT cache of Java 24 and later stores classes that are already loaded and linked. For the fastest start, GraalVM Native Image compiles everything ahead of time, with limits on dynamic features.

<details>
<summary><strong>Deep dive</strong></summary>

| Approach | Effect | Price |
|---|---|---|
| Fewer dependencies, lazy beans | Small to medium | Some work, and errors may show up later |
| Class data sharing (CDS) | Noticeably faster | One extra step in the build |
| AOT cache, Java 24 and later | Often around 40% faster | A training run |
| GraalVM Native Image | Starts in tens of milliseconds, uses little memory | Long builds, reflection must be declared, usually lower peak speed |
| CRaC | Continues from a snapshot of a running JVM | Needs support from the JVM, Linux and your code |

**Using the AOT cache in Java 25**

1. Training run: `java -XX:AOTCacheOutput=app.aot -jar app.jar`. Use the application a little, then stop it.
2. Normal run: `java -XX:AOTCache=app.aot -jar app.jar`.

Java 25 also stores statistics about busy methods, so the JIT compiler can start its work earlier. The cache must be created with the same JVM and class path that you run with.

**When does it matter?** For functions that are started on demand, for command line tools, and when you add instances under load. A service that runs for weeks gains little.

</details>

## Likely follow-ups

- **Why does Native Image have trouble with reflection?** It keeps only code it can find by analyzing the program. Classes that are named only in a string aren't found, unless you list them.
- **Where does the time go in a Spring Boot application?** Mostly into loading classes, scanning for components, creating proxies and opening connections. Spring's startup endpoint shows the time per step.

## Common trap

Recommending Native Image as the general answer. It's a trade-off, and for a long-running service with high load, the normal JVM is often faster.
