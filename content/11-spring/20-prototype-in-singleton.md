---
id: prototype-in-singleton
title: What happens if you inject a prototype bean into a singleton?
level: hard
java: all versions
---

## Short answer

The singleton is created once, so the prototype is injected once. From then on, it always uses the same instance. To get a new one each time, inject an `ObjectProvider` and call `getObject()`, or use a scoped proxy.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;
import java.util.concurrent.atomic.AtomicInteger;

public class PrototypeInSingleton {
    static final AtomicInteger created = new AtomicInteger();

    @Component @Scope("prototype") static class Report {
        final int number = created.incrementAndGet();
    }

    @Service static class Wrong {
        private final Report report;
        Wrong(Report report) { this.report = report; }
        int next() { return report.number; }
    }
    @Service static class Right {
        private final ObjectProvider<Report> reports;
        Right(ObjectProvider<Report> reports) { this.reports = reports; }
        int next() { return reports.getObject().number; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Report.class, Wrong.class, Right.class)) {
            Wrong wrong = context.getBean(Wrong.class);
            Right right = context.getBean(Right.class);
            System.out.println("wrong: " + wrong.next() + " " + wrong.next());
            System.out.println("right: " + right.next() + " " + right.next());
        }
    }
}
```

```output
wrong: 1 1
right: 2 3
```

**The same problem with `request` scope** shows up differently. At startup there's no request yet, so the injection fails. The solution is a *scoped proxy*:

`@Scope(value = "request", proxyMode = ScopedProxyMode.TARGET_CLASS)`, or in short `@RequestScope`.

The singleton then gets a placeholder that finds the right object for the current request on every call.

**Do you need a prototype bean at all?** Often not. If the object needs no injected dependencies, simply create it with `new`. If it does, a small factory class is easier to understand.

</details>

## Likely follow-ups

- **What other options are there?** `@Lookup` on a method that Spring overrides, or `Provider<Report>` from the standard `jakarta.inject` package.
- **Who cleans up prototype beans?** You do. Spring doesn't keep track of them after creating them.

## Common trap

Assuming that the scope of the inner bean decides. What counts is *when* the injection happens.
