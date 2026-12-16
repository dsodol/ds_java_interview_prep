---
id: circular-dependency
title: What do you do about a circular dependency between beans?
level: medium
java: all versions
---

## Short answer

With constructor injection, neither bean can be created first, so the application doesn't start. Spring Boot forbids such circles by default. The real fix is to change the design: move the shared part into a third class, or use an event.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.beans.factory.BeanCurrentlyInCreationException;
import org.springframework.beans.factory.UnsatisfiedDependencyException;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

public class CircularDependency {
    @Service static class Orders    { Orders(Customers c) {} }
    @Service static class Customers { Customers(Orders o) {} }

    record OrderPlaced(String customer) {}

    @Service static class BetterOrders {                       // doesn't know who listens
        private final ApplicationEventPublisher events;
        BetterOrders(ApplicationEventPublisher events) { this.events = events; }
        void place(String customer) { events.publishEvent(new OrderPlaced(customer)); }
    }
    @Service static class BetterCustomers {
        BetterCustomers(BetterOrders orders) {}
        @EventListener void on(OrderPlaced e) { System.out.println("points for " + e.customer()); }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Orders.class, Customers.class)) {
            System.out.println("started");
        } catch (UnsatisfiedDependencyException e) {
            System.out.println("can't start: " + (e.getRootCause() instanceof BeanCurrentlyInCreationException));
        }
        try (var context = new AnnotationConfigApplicationContext(BetterOrders.class, BetterCustomers.class)) {
            context.getBean(BetterOrders.class).place("ada");
        }
    }
}
```

```output
can't start: true
points for ada
```

**Ways out, best first**

1. Move what both need into a third class.
2. Merge the two, if they really belong together.
3. Publish an event in one and listen in the other.
4. `@Lazy` on one parameter. Spring then injects a proxy that looks up the real bean later. That's a temporary fix.

**Events run in the same thread and transaction by default.** With `@TransactionalEventListener`, the listener runs only after the commit, which is what you want for sending mail.

</details>

## Likely follow-ups

- **Why did it work with field injection?** Spring could create both objects first and fill in the fields afterwards. The design problem was just hidden.
- **What does the setting `spring.main.allow-circular-references` do?** It allows them again. Use it only while you're moving an old application.

## Common trap

Offering `@Lazy` as the solution. It's better to say why the circle is there and how to remove it.
