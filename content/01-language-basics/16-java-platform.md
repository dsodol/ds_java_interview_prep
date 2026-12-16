---
id: java-platform
title: What does "write once, run anywhere" mean, and is Java purely object-oriented?
level: easy
java: all versions
---

## Short answer

Java source is compiled to bytecode, which runs on any system that has a JVM, without compiling again. Java is statically typed: the compiler knows every variable's type. It isn't purely object-oriented, because it has primitives and static members.

<details>
<summary><strong>Deep dive</strong></summary>

**How Java differs from C++**

| | Java | C++ |
|---|---|---|
| Compiles to | Bytecode for the JVM | Machine code for one platform |
| Memory | Garbage collector | You, or smart pointers |
| Pointers | Only references, no arithmetic with addresses | Yes |
| Multiple inheritance of classes | No, only interfaces | Yes |
| Operator overloading | No, only `+` for strings is built in | Yes |

**Why no pointers?** Without them, code can't read or overwrite random memory. That removes a whole group of crashes and security holes.

**`PATH` and class path** are often confused. `PATH` is a setting of the operating system that tells it where to find programs such as `java`. The *class path* tells the JVM where to find your classes and libraries.

**What isn't portable?** File paths, line endings, the default time zone, native libraries. The code runs everywhere, but may behave differently. Use `Path`, `System.lineSeparator()` and explicit settings.

</details>

## Likely follow-ups

- **What's the difference between statically and dynamically typed?** In Java, types are checked when compiling. In Python or JavaScript, they're checked while the program runs.
- **What can you see with `javap -c MyClass`?** The bytecode. It's useful for questions such as "what does the compiler make of this?"

## Common trap

"Java is 100% object-oriented." An `int` isn't an object and has no methods.
