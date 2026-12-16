---
id: kubernetes-java-resources
title: How do you set memory and CPU for Java in Kubernetes?
level: hard
java: 11 and later
---

## Short answer

Set the memory request and limit to the same value, and give the heap about 75% of it with `-XX:MaxRAMPercentage`. The rest is for metaspace, threads and buffers. For the CPU, set a request. Be careful with limits, because Java gets slowed down, mostly while starting.

<details>
<summary><strong>Deep dive</strong></summary>

```
resources:
  requests: { cpu: "500m", memory: 1Gi }
  limits:   { memory: 1Gi }
env:
  - { name: JAVA_TOOL_OPTIONS, value: "-XX:MaxRAMPercentage=75" }
```

| | Request | Limit |
|---|---|---|
| Used for | Choosing a server, guaranteed | Upper bound |
| Memory, if exceeded | – | Container is killed, `OOMKilled` |
| CPU, if exceeded | – | Slowed down (*throttling*) |

**Without a setting, the heap is only 25%** of the memory. In a 1 GB container, that's 256 MB, and the rest is wasted.

**Where the memory goes:** heap, metaspace, the code cache, about 1 MB for each platform thread, direct buffers, and the garbage collector itself. In small containers below 512 MB, 75% can be too much.

**Java looks at the CPU limit,** or at the number of CPUs of the server if there isn't one. From this it chooses

- the garbage collector: with fewer than 2 CPUs or less than about 1.8 GB, the Serial GC, up to Java 26. Since Java 27, G1 is the default everywhere
- the number of GC threads, and the size of the common `ForkJoinPool`.

If needed, set it yourself with `-XX:ActiveProcessorCount=2`.

**Is the container being killed?** `kubectl describe pod` shows `OOMKilled`, exit code 137. That isn't an `OutOfMemoryError` of Java, so there's no heap dump. Look at the memory outside the heap with Native Memory Tracking.

</details>

## Likely follow-ups

- **Why request and limit equal for memory?** Memory can't be taken back. If a server runs short, Pods using more than they requested are ended first.
- **How do you find the right values?** Run it under realistic load, look at the metrics, and add a reserve.

## Common trap

Setting `-Xmx` to the same value as the limit. With everything outside the heap, the container then exceeds it.
