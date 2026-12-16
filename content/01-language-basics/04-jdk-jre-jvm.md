---
id: jdk-jre-jvm
title: What is the difference between the JDK, the JRE and the JVM?
level: easy
java: all versions
---

## Short answer

The JVM runs bytecode. The JRE is the JVM plus the standard library, which is enough to run Java programs. The JDK is everything in the JRE plus development tools such as `javac`, `jar` and `jshell`.

<details>
<summary><strong>Deep dive</strong></summary>

What happens between source code and a running program:

1. `javac` compiles `.java` files to `.class` files. These contain bytecode, which isn't tied to any processor or operating system.
2. The JVM loads the classes and verifies the bytecode.
3. It starts by interpreting the bytecode, and counts how often each method runs.
4. The just-in-time (JIT) compiler turns the busiest methods into optimized machine code while the program is running.

This is why the same `.class` file runs on Windows, Linux and macOS: the bytecode is portable, and each platform has its own JVM.

**What changed over time**

- Since Java 11, OpenJDK and Oracle no longer offer a separate JRE download. You install a JDK, or use `jlink` to build a small runtime with only the modules your application needs. Some other vendors still publish JRE builds.
- Since Java 11, `java Hello.java` compiles and runs a single source file in one step.

</details>

## Likely follow-ups

- **Is Java compiled or interpreted?** Both. Source is compiled to bytecode ahead of time. The JVM then interprets it and compiles the hot parts to machine code.
- **Can the JVM run other languages?** Yes. Kotlin, Scala and Groovy also compile to bytecode.
- **What does `UnsupportedClassVersionError` mean?** The class was compiled for a newer Java version than the one running it. Compile with `javac --release 17`, for example, to target an older version.

## Common trap

"The JVM is platform-independent." The bytecode is. The JVM itself is a native program, with a different build for each platform.
