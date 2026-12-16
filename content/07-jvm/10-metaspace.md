---
id: metaspace
title: What is metaspace?
level: medium
java: 8 and later
---

## Short answer

The area where the JVM stores information about loaded classes: their structure, methods and constants. It's outside the heap, in native memory, and has no limit by default. It replaced the permanent generation in Java 8.

<details>
<summary><strong>Deep dive</strong></summary>

| | Permanent generation (up to 7) | Metaspace (since 8) |
|---|---|---|
| Where | Fixed area managed with the heap | Native memory |
| Default limit | Small, often 64 to 85 MB | None |
| Typical error | `OutOfMemoryError: PermGen space` | `OutOfMemoryError: Metaspace`, if you set a limit |

**When does it grow?** With every class that's loaded. Frameworks create many at run time: Spring and Hibernate make proxies, Mockito makes mocks, and some JSON libraries generate code.

**When does it shrink?** A class can only be unloaded together with its class loader, and only if nothing refers to that loader, its classes or their objects any more. One forgotten reference, such as a `ThreadLocal` or a running thread, keeps *all* the classes of a web application in memory after it's undeployed. That's a *class loader leak*.

**In production,** set `-XX:MaxMetaspaceSize`, for example to 256 MB. If there's a leak, you get a clear error instead of a container that's killed for using too much memory.

</details>

## Likely follow-ups

- **What else is in native memory?** Thread stacks, compiled code, direct buffers and the garbage collector's data.
- **Where are strings and static fields?** On the heap since Java 7. Only the class *information* is in metaspace.

## Common trap

Raising `-Xmx` after a `Metaspace` error. The two areas are separate, so it doesn't help.
