---
id: jvm-tools
title: Which tools do you use to look inside a running JVM?
level: medium
java: 11 and later
---

## Short answer

`jcmd` for almost everything: thread dumps, heap dumps and settings. JDK Flight Recorder to record what the application does, with so little overhead that it can run in production. Eclipse MAT or VisualVM to analyze heap dumps.

<details>
<summary><strong>Deep dive</strong></summary>

| Question | Command |
|---|---|
| Which JVMs are running? | `jcmd` |
| What are the threads doing? | `jcmd <pid> Thread.print` |
| What fills the heap? | `jcmd <pid> GC.class_histogram` |
| Full copy of the heap | `jcmd <pid> GC.heap_dump /tmp/heap.hprof` |
| Which settings are active? | `jcmd <pid> VM.flags` |
| Record for one minute | `jcmd <pid> JFR.start duration=60s filename=/tmp/app.jfr` |
| Memory outside the heap | `jcmd <pid> VM.native_memory`, needs a start flag |

**JDK Flight Recorder (JFR)** records CPU samples, allocations, locks, slow I/O and garbage collections, usually with about 1% overhead. Open the file in JDK Mission Control. Many teams let it run all the time, so the minutes before a problem are always recorded.

**How to read a thread dump:** take three, about ten seconds apart. A thread that's at the same place in all three is stuck or busy there. `BLOCKED` means it's waiting for a lock, and the dump shows who holds it.

**Be careful with heap dumps in production.** They stop the application for seconds, can be as large as the heap, and contain everything that's in memory, including passwords and customer data.

</details>

## Likely follow-ups

- **Your container has no JDK tools. What now?** Use `kubectl debug` with a JDK image, or start with `-XX:+HeapDumpOnOutOfMemoryError` and a path on a volume that survives.
- **What is the difference between sampling and instrumenting profilers?** Sampling looks at the stacks from time to time and costs little. Instrumenting adds code to every method, which is exact but changes the timing.

## Common trap

Naming only an IDE debugger. In production you can't stop at a breakpoint, so interviewers want to hear about dumps and recordings.
