---
id: heap-size
title: How do you set the heap size, especially in a container?
level: medium
java: 10 and later
---

## Short answer

`-Xmx` sets the maximum and `-Xms` the starting size. In a container, use `-XX:MaxRAMPercentage`, because the default is only 25% of the container's memory. Leave room for the rest of the JVM, or the system will kill the process.

<details>
<summary><strong>Deep dive</strong></summary>

**What a JVM process needs besides the heap**

- Metaspace, often 50 to 200 MB for a Spring application
- Thread stacks, up to 1 MB each
- Compiled code and the garbage collector's own data
- Direct buffers, used by Netty and other network libraries

So `-Xmx1g` in a container with a 1 GB limit doesn't work. The process grows past the limit, and the kernel ends it.

**Two different ways to run out of memory**

| | `OutOfMemoryError` | `OOMKilled` (exit code 137) |
|---|---|---|
| Who stops it | The JVM | The Linux kernel |
| Cause | The heap is too small, or there's a leak | The whole process is over the container limit |
| What you see | A stack trace, and a heap dump if enabled | Nothing in the application log |
| First step | Analyze the heap dump | Lower the heap share or raise the limit |

**A reasonable start for a service:** `-XX:MaxRAMPercentage=70`, then check the real usage. With a small container, the fixed parts take a larger share, so use a lower value.

The JVM has understood container limits since Java 10, and this was also added to later Java 8 updates.

</details>

## Likely follow-ups

- **Should `-Xms` and `-Xmx` be the same?** Often yes on servers. The heap then doesn't have to grow while the service is busy, and you notice at startup if there isn't enough memory.
- **How do you see where the memory goes?** Start with `-XX:NativeMemoryTracking=summary` and run `jcmd <pid> VM.native_memory`.

## Common trap

Giving the JVM as much heap as possible. A larger heap means fewer collections, but some collectors then take longer for each one, and the container has no reserve.
