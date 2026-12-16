---
id: process-thread
title: What is the difference between a process and a thread?
level: easy
java: all versions
---

## Short answer

A process is a running program with its own memory. Threads are parallel paths of execution inside one process. They share the heap, so they can exchange data easily, but they can also get in each other's way. Each thread has its own stack.

<details>
<summary><strong>Deep dive</strong></summary>

| | Process | Thread |
|---|---|---|
| Memory | Its own | Shares the heap with the others |
| Communication | Network, files, pipes | Shared objects |
| Cost to create | High | Lower, and very low for virtual threads |
| If it crashes | Others keep running | An exception ends only that thread, but a JVM crash ends all |

**Concurrent or parallel?** *Concurrent* means that several tasks make progress in the same period, possibly by taking turns on one core. *Parallel* means that they really run at the same moment on several cores.

**Why use threads at all?**

- To use several CPU cores for a calculation
- To do something useful while waiting for a network or disk
- To keep an application responding during long work

**What you pay:** switching between threads takes time, and shared data needs protection. Wrong protection gives bugs that appear rarely and are hard to repeat.

</details>

## Likely follow-ups

- **When does the JVM exit?** When the last non-daemon thread ends, or on `System.exit()`. *Daemon* threads, such as those of the garbage collector, don't keep it running.
- **What is a context switch?** The operating system stops one thread and continues another. Registers are saved and loaded, and the caches have to warm up again.

## Common trap

"More threads make it faster." For pure calculation, more threads than cores only add switching.
