---
id: class-not-found
title: What is the difference between ClassNotFoundException and NoClassDefFoundError?
level: medium
java: all versions
---

## Short answer

`ClassNotFoundException` means code asked for a class by name, for example with `Class.forName`, and it wasn't there. `NoClassDefFoundError` means a class that was present when compiling can't be loaded now, because it's missing or its static initialization failed earlier.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ClassNotFound {
    static class Broken {
        static final int VALUE = Integer.parseInt("oops");
    }

    public static void main(String[] args) {
        try {
            Class.forName("com.example.Missing");
        } catch (ClassNotFoundException e) {
            System.out.println("1 " + e.getClass().getSimpleName());
        }

        for (int i = 2; i <= 3; i++) {
            try {
                System.out.println(Broken.VALUE);
            } catch (Throwable t) {
                System.out.println(i + " " + t.getClass().getSimpleName());
            }
        }
    }
}
```

```output
1 ClassNotFoundException
2 ExceptionInInitializerError
3 NoClassDefFoundError
```

The third case causes a lot of confusion. The class *is* there, but its static block failed on the first use, and the JVM won't try again. **Look further up in the log for the first `ExceptionInInitializerError`.** That one has the real cause.

**Usual reasons in projects**

- A dependency has scope `provided` or `compileOnly`, but the server doesn't supply it.
- Two libraries need different versions of a third. Then you may also see `NoSuchMethodError`.
- The build left a class out of the JAR.

**How to find version conflicts:** `mvn dependency:tree` or `gradle dependencies`.

</details>

## Likely follow-ups

- **What does `NoSuchMethodError` tell you?** The code was compiled against one version of a library and is running with another.
- **Why is one an exception and the other an error?** The first is expected when you load by name, so you have to handle it. The second means that the installation is broken.

## Common trap

Treating both as "it's not on the class path". Mention the failed static initializer, because few candidates do.
