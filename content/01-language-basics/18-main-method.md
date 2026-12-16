---
id: main-method
title: Why is the main method public static void?
level: easy
java: all versions, simpler from 25
---

## Short answer

The JVM calls it from outside, so it's `public`. No object exists yet, so it's `static`. It returns nothing to the caller, so it's `void`. The `String[]` holds the command line arguments. Since Java 25, `void main()` alone is enough.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class MainMethod {
    public static void main(String[] args) {
        System.out.println("started with " + args.length + " arguments");
        main(7);                                   // overloads are ordinary methods
    }

    static void main(int number) { System.out.println("just an overload: " + number); }
}
```

```output
started with 0 arguments
just an overload: 7
```

**Java 25 made the start easier.** This is a complete program, in a file of its own without a class:

```
void main() {
    IO.println("Hello");
}
```

The JVM still prefers the classic form if both exist.

**What if something is missing?** Before Java 25, a `main` without `static` compiled, but didn't start, with an error at run time. A program can have a `main` in several classes. You choose one when starting it.

**What ends the program?** The end of `main` isn't enough if other non-daemon threads are still running. To report a result to the shell, call `System.exit(code)`. 0 means success.

</details>

## Likely follow-ups

- **Can `main` be `final` or `synchronized`?** Yes, it's allowed, but has no use.
- **Can you run code before `main`?** Yes, in a `static` block of the class.

## Common trap

"`main` can't be overloaded." It can. The JVM just doesn't call the overloads.
