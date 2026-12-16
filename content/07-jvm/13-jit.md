---
id: jit
title: What does the JIT compiler do?
level: medium
java: all versions
---

## Short answer

The JVM starts by interpreting bytecode and counts how often methods run. Busy ones are compiled to machine code while the program runs, first quickly, then again with stronger optimization. That's why Java applications get faster in the first seconds or minutes.

<details>
<summary><strong>Deep dive</strong></summary>

**Two compilers work together**

1. **C1** compiles quickly with simple optimizations, and adds code that collects statistics.
2. **C2** takes longer, uses those statistics, and produces much faster code for the busiest methods.

**The most important optimizations**

- **Inlining:** copies the body of a small method into its caller. This makes most other optimizations possible, and it's why small methods don't cost anything.
- **Optimizing for what really happens:** if an interface call has only ever seen one class, it's compiled as a direct call.
- **Removing work:** results that aren't used, checks that can't fail, and objects that never leave the method.

**Deoptimization:** C2 makes assumptions. If one turns out to be wrong, for example because a second implementation is loaded, the JVM throws the compiled code away, goes back to the interpreter and compiles again later.

**Why simple benchmarks lie:** a loop with `System.nanoTime()` also measures interpreting and compiling. Or C2 notices that you don't use the result and removes the code you wanted to measure. Use JMH, which takes care of both.

</details>

## Likely follow-ups

- **What is warm-up, and why does it matter for deployments?** New instances are slow at first. Send them some traffic before they get their full share, or use the AOT cache of newer Java versions.
- **What does "hot spot" mean?** A small part of the code that uses most of the time. The JVM is named after it.
- **What is a megamorphic call?** A call that meets three or more implementations at the same place. The compiler can then usually no longer insert the method directly, and the call gets slower.

## Common trap

"Java is slow because it's interpreted." After warm-up, the important parts run as optimized machine code.
