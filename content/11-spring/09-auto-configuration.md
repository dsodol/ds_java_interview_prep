---
id: auto-configuration
title: How does Spring Boot auto-configuration work?
level: medium
java: all versions
---

## Short answer

Boot contains many configuration classes with conditions, such as "if this class is on the class path" and "if the user hasn't defined such a bean". At startup, the ones whose conditions are met create their beans. Your own beans always come first.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.context.annotation.*;

public class AutoConfigurationDemo {
    interface Mailer { String name(); }

    @AutoConfiguration
    @ConditionalOnClass(name = "org.h2.Driver")                                  // a library is there
    static class MailAutoConfiguration {
        @Bean @ConditionalOnMissingBean                                           // you haven't made one
        Mailer defaultMailer() { return () -> "default mailer"; }
    }

    @Configuration static class Empty {}
    @Configuration static class Custom { @Bean Mailer mine() { return () -> "my mailer"; } }

    static String run(Class<?> userConfig) {
        try (var context = new AnnotationConfigApplicationContext(userConfig, MailAutoConfiguration.class)) {
            return context.getBean(Mailer.class).name();
        }
    }

    public static void main(String[] args) {
        System.out.println(run(Empty.class));
        System.out.println(run(Custom.class));
    }
}
```

```output
default mailer
my mailer
```

**How Boot finds these classes:** each library lists them in the file `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.

**Common conditions**

| Annotation | Applies if |
|---|---|
| `@ConditionalOnClass` | A class is on the class path |
| `@ConditionalOnMissingBean` | You haven't defined such a bean |
| `@ConditionalOnProperty` | A setting has a certain value |

**When something isn't configured as expected,** start with `--debug`. Boot then prints a report of what was applied and why the rest wasn't. The actuator endpoint `/actuator/conditions` shows the same.

</details>

## Likely follow-ups

- **How do you turn one off?** `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`, or with the property `spring.autoconfigure.exclude`.
- **What is a starter?** Only a list of dependencies. The auto-configuration reacts to the libraries it brings in.

## Common trap

Calling it magic. Knowing `@ConditionalOnMissingBean` is usually enough to explain it.
