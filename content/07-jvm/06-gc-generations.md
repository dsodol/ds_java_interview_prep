---
id: gc-generations
title: What are the young and old generations?
level: medium
java: all versions
---

## Short answer

Most objects die soon after they're created. So the heap is split: new objects go to the young generation, which is cleaned often and quickly. Those that survive several collections move to the old generation, which is cleaned less often.

<details>
<summary><strong>Deep dive</strong></summary>

**The life of an object**

1. It's created in *Eden*. This is very fast, because each thread has its own piece of Eden and only moves a pointer.
2. When Eden is full, a *young collection* copies the live objects to a *survivor* space. Everything else in Eden is gone at once.
3. Each time the object survives, its age goes up by one.
4. At a certain age, at most 15, it's *promoted* to the old generation.

**Why this is fast:** a young collection costs time for the objects that *live*, not for those that die. If 98% are dead, there's very little to do.

**What this means for your code**

- Creating short-lived objects is cheap. There's usually no need to reuse them.
- Objects that live for a medium time are the worst case. They're copied several times, promoted, and die soon after.
- Very large arrays often go directly to the old generation.

The last step to the old generation can go wrong. If it fills up faster than it's cleaned, the JVM has to do a *full collection*, the slowest kind.

</details>

## Likely follow-ups

- **What is premature promotion?** Objects reach the old generation although they'll die soon, because the young generation is too small for the rate of new objects. You see it as an old generation that fills quickly and is nearly empty after cleaning.
- **Do all collectors use generations?** All the common ones do today. ZGC got them in Java 21, and Shenandoah in Java 25.

## Common trap

Recommending object pools for ordinary objects. Pooled objects live long, so they cost the collector more than new ones. Pool only what's expensive to create, such as connections.
