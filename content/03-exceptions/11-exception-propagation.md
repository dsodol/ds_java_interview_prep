---
id: exception-propagation
title: What happens to an exception that nobody catches?
level: easy
java: all versions
---

## Short answer

It goes up the call stack, method by method, until a matching `catch` is found. On the way, each `finally` block runs. If there's none, the thread ends and prints the stack trace. Other threads keep running.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class ExceptionPropagation {
    static void database() { throw new IllegalStateException("connection lost"); }
    static void service()  { try { database(); } finally { System.out.println("2 service cleans up"); } }
    static void controller() {
        try { service(); System.out.println("never printed"); }
        catch (IllegalStateException e) {
            System.out.println("3 caught: " + e.getMessage());
            System.out.println("4 thrown in: " + e.getStackTrace()[0].getMethodName());
        }
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("1 start");
        controller();

        Thread t = new Thread(() -> database());
        t.setUncaughtExceptionHandler((thread, e) -> System.out.println("5 thread ended by: " + e.getMessage()));
        t.start();
        t.join();
        System.out.println("6 main goes on");
    }
}
```

```output
1 start
2 service cleans up
3 caught: connection lost
4 thrown in: database
5 thread ended by: connection lost
6 main goes on
```

**How to read a stack trace:** the first line shows the type and message. Below it are the methods, the one that threw first. Look for the first line from *your own* code. If there's a `Caused by:`, start with the last one. It's the original problem.

**Checked exceptions** go up in the same way, but every method on the path has to declare them.

</details>

## Likely follow-ups

- **What does a web server do with an uncaught exception?** It catches it, logs it and answers 500. The thread goes back to the pool.
- **Where is the last place to react?** `Thread.setDefaultUncaughtExceptionHandler`. Useful for logging, not for repairing anything.

## Common trap

"An uncaught exception stops the JVM." It ends only its thread. The JVM stops when the last non-daemon thread is gone.
