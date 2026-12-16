---
id: class-loading
title: How does class loading work?
level: medium
java: 9 and later
---

## Short answer

A class is loaded the first time it's needed: it's read, checked, prepared and then initialized. Class loaders ask their parent first, so core classes such as `String` always come from the JDK and can't be replaced by your own.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ClassLoading {
    static class Lazy {
        static final int CONSTANT = 1;
        static { System.out.println("Lazy initialized"); }
        static void use() {}
    }

    public static void main(String[] args) {
        System.out.println(Lazy.CONSTANT);
        Lazy[] array = new Lazy[3];
        System.out.println("array created");
        Lazy.use();

        System.out.println(String.class.getClassLoader());
        System.out.println(ClassLoading.class.getClassLoader().getClass().getSimpleName());
    }
}
```

```output
1
array created
Lazy initialized
null
AppClassLoader
```

Neither the constant nor the array initializes the class. The first static method call does.

**The steps**

1. **Loading:** find the bytes and create a `Class` object.
2. **Linking:** verify the bytecode, give static fields their default values, and resolve references to other classes.
3. **Initialization:** run static blocks and assign static fields, once and safely with several threads.

**The built-in loaders:** *bootstrap* for the core (shown as `null`), *platform* for other JDK modules, and *application* for your class path. Each asks its parent before looking itself.

**Who breaks this rule?** Application servers. Each web application has its own loader that looks at its own classes first, so two applications can use different versions of the same library.

</details>

## Likely follow-ups

- **When are two classes the same?** When both the name *and* the class loader match. That's the cause of the strange message `class A cannot be cast to class A`.
- **Why is a static nested class a good way to create a lazy singleton?** The JVM initializes it on first use, exactly once, with no locking in your code.

## Common trap

Saying that all classes are loaded at startup. They're loaded when needed, so a missing class may only be noticed after hours.
