---
id: spring-proxies
title: Why does @Transactional not work when you call the method from the same class?
level: hard
java: all versions
---

## Short answer

Spring wraps your bean in a proxy, and the proxy starts the transaction. A call such as `this.save()` goes directly to the object and skips the proxy. The annotation is then ignored without any warning. Move the method to another bean.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.context.annotation.*;
import org.springframework.transaction.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.*;

public class SpringProxies {
    @Configuration @EnableTransactionManagement @Import({Orders.class, Saver.class})
    static class AppConfig {
        @Bean PlatformTransactionManager transactionManager() {           // only prints what happens
            return new AbstractPlatformTransactionManager() {
                protected Object doGetTransaction() { return new Object(); }
                protected void doBegin(Object t, TransactionDefinition d) { System.out.println("  begin"); }
                protected void doCommit(DefaultTransactionStatus s)       { System.out.println("  commit"); }
                protected void doRollback(DefaultTransactionStatus s)     { System.out.println("  rollback"); }
            };
        }
    }

    static class Saver {
        @Transactional public void save() { System.out.println("  saving"); }
    }

    static class Orders {
        private final Saver saver;
        Orders(Saver saver) { this.saver = saver; }

        @Transactional public void save() { System.out.println("  saving"); }
        public void insideCall()          { save(); }          // this.save(): no proxy
        public void otherBean()           { saver.save(); }    // through the proxy of Saver
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            Orders orders = context.getBean(Orders.class);
            System.out.println("from outside");  orders.save();
            System.out.println("same class");    orders.insideCall();
            System.out.println("other bean");    orders.otherBean();
            System.out.println(orders.getClass() == Orders.class ? "original class" : "a generated subclass");
        }
    }
}
```

```output
from outside
  begin
  saving
  commit
same class
  saving
other bean
  begin
  saving
  commit
a generated subclass
```

```
caller ──► proxy ──► begin ──► your object
                                  │  this.save()
                                  └──► your object     ← the proxy isn't involved
```

**The same is true for** `@Async`, `@Cacheable`, `@Retryable`, `@PreAuthorize` and your own aspects. They all use proxies.

**Solutions**

1. Move the method into another bean. This is usually also the better design.
2. Put `@Transactional` on the outer method, if the whole thing belongs together.
3. Use `TransactionTemplate` in the code: `template.executeWithoutResult(s -> save())`.
4. Use AspectJ weaving, which changes the class itself. Powerful, but complex.

</details>

## Likely follow-ups

- **Which methods can a proxy not intercept?** `private`, `static` and `final` ones. With `final`, there's an extra trap: the method runs on the proxy object, whose fields are `null`.
- **What is AOP?** Aspect-oriented programming: you write things that concern many places, such as transactions, once and say where they apply.

## Common trap

Suggesting that a bean should inject itself. It works, but everyone who reads it will wonder why.
