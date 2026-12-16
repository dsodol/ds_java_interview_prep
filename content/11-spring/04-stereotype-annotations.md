---
id: stereotype-annotations
title: What is the difference between @Component, @Service, @Repository and @Controller?
level: easy
java: all versions
---

## Short answer

All four register a class as a bean. `@Service` only shows the purpose. `@Repository` also translates database exceptions into Spring's own. `@Controller` handles web requests. `@Bean` is different: it goes on a method, for objects whose class you can't annotate.

<details>
<summary><strong>Deep dive</strong></summary>

| Annotation | Adds |
|---|---|
| `@Component` | Nothing, the general form |
| `@Service` | Nothing, marks business logic |
| `@Repository` | Translation to `DataAccessException` |
| `@Controller` | Handles requests, returns names of views |
| `@RestController` | Like `@Controller`, but the return value *is* the response |

```java spring
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Service;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

public class StereotypeAnnotations {
    @Service static class Reports {
        private final Clock clock;
        Reports(Clock clock) { this.clock = clock; }
        String title() { return "Report " + clock.instant(); }
    }

    @Configuration
    @Import(Reports.class)                       // normally found by component scanning
    static class AppConfig {
        @Bean Clock clock() {                    // Clock is a JDK class, so you can't annotate it
            return Clock.fixed(Instant.parse("2026-12-16T00:00:00Z"), ZoneOffset.UTC);
        }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            System.out.println(context.getBean(Reports.class).title());
            System.out.println(context.containsBean("clock"));
        }
    }
}
```

```output
Report 2026-12-16T00:00:00Z
true
```

**Why does the translation matter?** Each database reports a duplicate key in its own way. With Spring, you always catch `DuplicateKeyException`, whichever database it is.

</details>

## Likely follow-ups

- **When do you use `@Bean` instead of `@Component`?** For classes from libraries, or when creating the object takes several steps or a decision.
- **What is the name of a bean?** The class name with a lowercase first letter, or the name of the `@Bean` method. You rarely need it.

## Common trap

Saying that they're all the same. The exception translation of `@Repository` is the detail interviewers wait for.
