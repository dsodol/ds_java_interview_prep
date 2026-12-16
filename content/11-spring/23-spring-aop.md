---
id: spring-aop
title: What do aspect, advice, pointcut and join point mean?
level: medium
java: all versions
---

## Short answer

An aspect bundles code that concerns many places, such as logging. The advice is the code itself, the pointcut says where it applies, and a join point is one place where it can run. In Spring, that's always a method call on a bean.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;

public class SpringAop {
    @Service static class Orders {
        public String place(String item) { System.out.println("  placing " + item); return "ok"; }
        public void cancel()             { throw new IllegalStateException("too late"); }
    }

    @Aspect @Component static class Monitoring {                                   // the aspect
        @Pointcut("within(SpringAop.Orders)") void orders() {}                     // the pointcut

        @Around("orders()") Object time(ProceedingJoinPoint call) throws Throwable {   // an advice
            System.out.println("before " + call.getSignature().getName());
            try { return call.proceed(); } finally { System.out.println("after"); }
        }
        @AfterThrowing(pointcut = "orders()", throwing = "e")
        void failed(Exception e) { System.out.println("failed: " + e.getMessage()); }
    }

    @Configuration @EnableAspectJAutoProxy @Import({Orders.class, Monitoring.class}) static class AppConfig {}

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            Orders orders = context.getBean(Orders.class);
            System.out.println(orders.place("tea"));
            try { orders.cancel(); } catch (IllegalStateException e) { System.out.println("caller gets the exception"); }
        }
    }
}
```

```output
before place
  placing tea
after
ok
before cancel
failed: too late
after
caller gets the exception
```

| Advice | Runs |
|---|---|
| `@Before` | Before the method |
| `@AfterReturning` | After success, sees the result |
| `@AfterThrowing` | After an exception |
| `@After` | Always, like `finally` |
| `@Around` | Around it, and can change everything |

**Weaving** means connecting the aspect with the code. Spring does it at run time with proxies. AspectJ can do it when compiling or loading, and then also reaches private methods and calls within the same class.

**Good pointcuts** are based on an annotation of your own: `@annotation(com.shop.Timed)`. Then you see at the method that something happens. Patterns based on names break when someone renames a method.

**Cross-cutting concerns** are things needed everywhere: logging, security, transactions, caching, measuring time.

</details>

## Likely follow-ups

- **How would you log every web request?** With a servlet filter. It also sees requests that never reach a controller.
- **What does an `@Around` advice have to do?** Call `proceed()` and return its result. If you forget that, the method doesn't run, or returns `null`.

## Common trap

Putting business logic into an aspect. Nobody who reads the method will know that it's there.
