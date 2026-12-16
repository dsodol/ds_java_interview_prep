---
id: packages-modules
title: What are packages and modules for?
level: medium
java: 9 and later
---

## Short answer

A package groups related classes, avoids name clashes and limits access. A module, available since Java 9, groups packages and declares which of them others may use and which modules it needs. Many applications still run on the class path, without modules of their own.

<details>
<summary><strong>Deep dive</strong></summary>

**A module declaration,** in `module-info.java`:

```
module com.shop.orders {
    requires java.sql;                          // I need this
    exports com.shop.orders.api;                // others may use this package
    opens com.shop.orders.model to com.fasterxml.jackson.databind;   // reflection allowed
}
```

| | Class path | Module path |
|---|---|---|
| A missing dependency | Found when a class is needed, maybe hours later | Found at startup |
| `public` means | Visible to everyone | Visible only if the package is exported |
| Same package in two JARs | Allowed, causes trouble | Not allowed |

**The JDK itself is made of modules.** With `jlink`, you can build a small runtime with only the ones you need. It's also why internal classes can't be used any more, and why old libraries need `--add-opens`.

**Imports** only save typing. They cost nothing at run time. `import java.util.*` doesn't include subpackages such as `java.util.concurrent`. If two imported packages both have a `List`, name the one you want. `java.lang` is always imported. Since Java 25, `import module java.base;` imports all the exported packages of a module.

</details>

## Likely follow-ups

- **What's a static import?** It imports static members: `import static java.lang.Math.max;`. Good for tests and constants, confusing if overused.
- **What happens if you import the same class twice?** Nothing. The compiler ignores it.
- **Does Spring Boot need modules?** No. Most Spring applications use the class path.
- **What is the difference between `PATH` and the classpath?** The operating system searches `PATH` for programs such as `java`. The JVM searches the *classpath* for classes and JAR files. You set it with `-cp`.

## Common trap

Saying that packages form a hierarchy. `com.shop` and `com.shop.orders` are two separate packages. The first gets no special access to the second.
