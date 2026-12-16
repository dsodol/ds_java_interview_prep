---
id: multiple-beans
title: What happens if there are two beans of the same type?
level: medium
java: all versions
---

## Short answer

Spring can't decide and stops at startup with `NoUniqueBeanDefinitionException`. Mark one as the default with `@Primary`, choose one by name with `@Qualifier`, or inject all of them as a `List` or `Map`.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.*;
import java.util.*;

public class MultipleBeans {
    interface Storage { String name(); }

    @Component("disk") @Primary @Order(2) static class Disk implements Storage  { public String name() { return "disk"; } }
    @Component("cloud") @Order(1)         static class Cloud implements Storage { public String name() { return "cloud"; } }

    @Service static class Files {
        Files(Storage standard, @Qualifier("cloud") Storage chosen, List<Storage> all, Map<String, Storage> byName) {
            System.out.println(standard.name());
            System.out.println(chosen.name());
            System.out.println(all.stream().map(Storage::name).toList());
            System.out.println(new TreeSet<>(byName.keySet()));
        }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Disk.class, Cloud.class, Files.class)) { }
    }
}
```

```output
disk
cloud
[cloud, disk]
[cloud, disk]
```

- **`@Primary`** is for "use this one unless someone asks for another".
- **`@Qualifier`** is for a conscious choice at one place.
- **`List`** collects all of them, sorted by `@Order`. Good for a chain of rules or handlers.
- **`Map`** has the bean names as keys. Good for choosing at run time.

If there's neither `@Primary` nor `@Qualifier`, Spring also compares the *parameter name* with the bean names. That works, but renaming a parameter can then break the application.

</details>

## Likely follow-ups

- **What if a bean may be missing?** Inject `ObjectProvider<Storage>` or `Optional<Storage>`. An empty `List` isn't allowed by default. Spring reports a missing bean.
- **How do you choose by configuration?** With `@ConditionalOnProperty` on the beans, so only one is created.

## Common trap

Using `@Qualifier` strings all over the code. A small annotation of your own, itself marked with `@Qualifier`, avoids typing errors.
