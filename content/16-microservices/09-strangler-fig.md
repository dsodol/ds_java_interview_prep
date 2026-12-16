---
id: strangler-fig
title: How do you move from a monolith to microservices?
level: medium
java: any
---

## Short answer

Step by step, with the strangler fig pattern. A gateway sits in front of the old application. You build one part as a new service, send its requests there, and remove the old code. This is repeated until little or nothing is left. A complete rewrite usually fails.

<details>
<summary><strong>Deep dive</strong></summary>

**The steps for one part**

1. Put a gateway or proxy in front. At first, it sends everything to the monolith.
2. Choose a part with clear boundaries that changes often. Not the most difficult one first.
3. Build the new service, with its own data.
4. Send a few requests to it, then more. If there are problems, switch back.
5. Delete the old code. This step is often forgotten.

**Protect the new model** with an *anti-corruption layer*: a translation between the old names and structures and the new ones.

**Branch by abstraction,** for parts in the middle of the monolith: put an interface around the old code, write a second implementation that calls the new service, and switch with a setting.

**Compare before you switch:** send requests to both, use the old answer, and log the differences. GitHub and others have replaced critical code in this way.

**Why not write everything new?** During that time, the old system keeps growing, nobody remembers all the special cases, and for a long time there's no benefit. With small steps, you can stop at any point and still have gained something.

**When should you stop?** If what's left works well and rarely changes, let it be.

</details>

## Likely follow-ups

- **What's the hardest part?** The data. As long as both write to the same tables, the service isn't really independent.
- **Why this name?** The strangler fig grows around a tree until it can stand by itself.

## Common trap

Starting without automatic tests and monitoring. You won't notice whether the new service behaves differently.
