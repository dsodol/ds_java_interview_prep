---
id: constructor-injection
title: Why is constructor injection better than field injection?
level: easy
java: all versions
---

## Short answer

The dependencies are visible, can be `final`, and the object is complete as soon as it exists. You can create it in a test with `new`. With `@Autowired` on fields, you need Spring or reflection, and a long list of dependencies is easy to overlook.

<details>
<summary><strong>Deep dive</strong></summary>

| | Constructor | Field |
|---|---|---|
| Fields can be `final` | Yes | No |
| Test without Spring | `new Service(mock)` | Only with reflection |
| Missing dependency | Error at once | `NullPointerException` later, if you create it yourself |
| Circular dependencies | Noticed at startup | Can stay hidden |
| Too many dependencies | A long constructor is a warning | Easy to miss |

```java spring
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.stereotype.*;

public class ConstructorInjection {
    @Repository static class Orders { int count() { return 3; } }

    @Service static class WithField {
        @Autowired private Orders orders;
        int count() { return orders.count(); }
    }
    @Service static class WithConstructor {
        private final Orders orders;
        WithConstructor(Orders orders) { this.orders = orders; }      // no @Autowired needed
        int count() { return orders.count(); }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Orders.class, WithField.class, WithConstructor.class)) {
            System.out.println(context.getBean(WithField.class).count() + " " + context.getBean(WithConstructor.class).count());
        }
        System.out.println(new WithConstructor(new Orders()).count());
        try {
            new WithField().count();
        } catch (NullPointerException e) {
            System.out.println("field injection fails without Spring");
        }
    }
}
```

```output
3 3
3
field injection fails without Spring
```

If a class has exactly one constructor, Spring uses it without `@Autowired`. With Lombok, `@RequiredArgsConstructor` writes it for you.

</details>

## Likely follow-ups

- **When do you use setter injection?** For optional dependencies, or ones that can change later. It's rare.
- **What do you do with eight constructor parameters?** Split the class. It probably has more than one responsibility.

## Common trap

"Field injection is shorter." It's the dependencies that are too many, not the characters.
