---
id: double-checked-locking
title: Why does double-checked locking need volatile, and how would you write a lazy singleton?
level: hard
java: 5 and later
---

## Short answer

Without `volatile`, another thread can see a reference to the object before its fields are written, and use a half-built object. The simplest correct solution is a static holder class. The JVM initializes it on first use, exactly once.

<details>
<summary><strong>Deep dive</strong></summary>

Creating an object takes three steps: reserve memory, run the constructor, and store the reference. Without `volatile`, the last two may appear in the wrong order to another thread. The quick first check runs without a lock, so it may find a reference to an unfinished object.

```java
public class DoubleCheckedLocking {
    static class Checked {
        private static volatile Checked instance;          // volatile is essential
        static Checked get() {
            Checked local = instance;
            if (local == null) {                            // fast path, no lock
                synchronized (Checked.class) {
                    local = instance;
                    if (local == null) instance = local = new Checked();
                }
            }
            return local;
        }
    }

    static class Simple {
        private Simple() { System.out.println("created"); }
        private static class Holder { static final Simple INSTANCE = new Simple(); }
        static Simple get() { return Holder.INSTANCE; }     // created on the first call
    }

    enum Settings { INSTANCE; String theme = "dark"; }

    public static void main(String[] args) {
        System.out.println(Checked.get() == Checked.get());
        System.out.println("before");
        System.out.println(Simple.get() == Simple.get());
        System.out.println(Settings.INSTANCE.theme);
    }
}
```

```output
true
before
created
true
dark
```

| Solution | Use it when |
|---|---|
| Holder class | You need a lazy `static` singleton. The usual choice |
| `enum` | The simplest, and safe against reflection and serialization |
| `static final` field | Creating it is cheap |
| Double-checked locking | You need a lazy *instance* field |

**In an application with Spring,** you need none of these. The container creates one instance of each bean.

</details>

## Likely follow-ups

- **Why the second check inside the lock?** Two threads can pass the first check together. The second one to get the lock must not create another object.
- **What is the local variable for?** It saves one volatile read when the object already exists.
- **What's coming in the JDK?** *Lazy constants*, still a preview in Java 27. You give a function, and the JVM runs it at most once.

## Common trap

Writing double-checked locking from memory without `volatile`. That's exactly the mistake the question is looking for.
