---
id: scenario-memory-growth
title: The memory use of a service grows until it's restarted. How do you investigate?
level: medium
java: any
---

## Short answer

First check whether it's the heap. Look at the heap *after* each garbage collection. If that rises, it's a leak: compare two heap dumps and see who holds the growing objects. If the heap is stable but the process grows, look at threads, direct buffers and metaspace.

<details>
<summary><strong>Deep dive</strong></summary>

```
Memory of the process grows
├── heap after GC grows too   → leak in the heap       → heap dumps
└── heap after GC is stable   → memory outside the heap → native memory tracking
```

**A leak in the heap**

1. `jcmd <pid> GC.class_histogram` now and an hour later. Which classes have grown?
2. Take a heap dump and open it in Eclipse MAT.
3. Look at the *dominator tree*: which object keeps the most memory alive?
4. Follow the path to the root. Often it ends in a static map, a `ThreadLocal`, a listener or a queue.

**Outside the heap**

| Cause | Sign |
|---|---|
| Threads that never end | The number of threads keeps rising |
| Direct buffers | Grows with network traffic |
| Metaspace | The number of loaded classes keeps rising |
| A native library | Not visible in Java's own tools |

**Important numbers in MAT:** *shallow size* is the object alone. *Retained size* is everything that would be freed with it. Sort by the second one.

**Until it's fixed:** plan regular restarts, raise the limit, and set `-XX:+HeapDumpOnOutOfMemoryError`. Tell the team openly that it's a temporary solution.

</details>

## Likely follow-ups

- **Why doesn't the process give memory back after a peak?** The JVM keeps the heap for the next peak. Some collectors return it after a while. Growth that stops is not a leak.
- **Can you take a heap dump in production?** Yes, but the application stops for seconds, the file is large, and it contains personal data. Take the instance out of the load balancer first.

## Common trap

Looking at the memory curve of the container and calling it a leak. Without the number after garbage collection, you can't tell.
