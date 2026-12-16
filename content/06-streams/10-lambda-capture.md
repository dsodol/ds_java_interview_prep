---
id: lambda-capture
title: Why must variables used in a lambda be effectively final?
level: medium
java: 8 and later
---

## Short answer

The lambda gets a copy of the local variable's value, because it may run later or on another thread, when the method has already ended. If the variable could change, the copy and the original would disagree, so the compiler doesn't allow it.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

public class LambdaCapture {
    private int field = 0;

    void fields() {
        Runnable r = () -> field++;           // allowed: captures "this", not the field
        r.run();
        r.run();
        System.out.println(field);
    }

    public static void main(String[] args) {
        List<Runnable> tasks = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            int copy = i;                     // a new variable in each pass
            tasks.add(() -> System.out.print(copy + " "));
            // tasks.add(() -> System.out.print(i));   // doesn't compile: i changes
        }
        tasks.forEach(Runnable::run);
        System.out.println();

        AtomicInteger total = new AtomicInteger();
        List.of(1, 2, 3).forEach(total::addAndGet);
        System.out.println(total);

        new LambdaCapture().fields();
    }
}
```

```output
0 1 2 
6
2
```

*Effectively final* means that the variable is never assigned again. You don't have to write `final`.

Fields aren't restricted, because the lambda captures `this` and reads the field each time it runs. That also means you're responsible for thread safety.

The variable of a for-each loop, `for (String s : list)`, is new in every pass, so you can use it directly.

</details>

## Likely follow-ups

- **Why do people use a one-element array, `int[] sum = {0}`?** The reference never changes, so the compiler accepts it. It works, but it's a sign that you should use `reduce`, `sum()` or a loop.
- **How is JavaScript different?** Its functions capture the variable itself and not a copy, so they see later changes.

## Common trap

Saying that it's a thread-safety rule. That's one benefit, but the main reason is that a local variable lives on the stack and is gone when the method returns.
