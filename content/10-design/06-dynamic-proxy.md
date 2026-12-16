---
id: dynamic-proxy
title: How do frameworks add behavior to your objects at run time?
level: hard
java: all versions
---

## Short answer

They create a proxy: an object that looks like yours, does something before and after each call, and passes the call on. The JDK can do this for interfaces. For ordinary classes, libraries such as CGLIB and Byte Buddy generate a subclass.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;

public class DynamicProxy {
    @Retention(RetentionPolicy.RUNTIME) @interface Transactional {}

    interface Orders {
        @Transactional void save(String item);
        int count();
    }
    static class OrderService implements Orders {
        public void save(String item) { System.out.println("  saving " + item); if (item.isEmpty()) throw new IllegalArgumentException("empty"); }
        public int count()            { return 1; }
    }

    static Orders transactional(Orders target) {
        return (Orders) Proxy.newProxyInstance(Orders.class.getClassLoader(), new Class<?>[] {Orders.class}, (proxy, method, args) -> {
            if (!method.isAnnotationPresent(Transactional.class)) return method.invoke(target, args);
            System.out.println("begin");
            try {
                Object result = method.invoke(target, args);
                System.out.println("commit");
                return result;
            } catch (InvocationTargetException e) {
                System.out.println("rollback");
                throw e.getCause();
            }
        });
    }

    public static void main(String[] args) {
        Orders orders = transactional(new OrderService());
        orders.save("tea");
        System.out.println(orders.count());
        try { orders.save(""); } catch (IllegalArgumentException e) { System.out.println("caller sees: " + e.getMessage()); }
    }
}
```

```output
begin
  saving tea
commit
1
begin
  saving 
rollback
caller sees: empty
```

This is, in short, how `@Transactional` works.

| | JDK proxy | Generated subclass |
|---|---|---|
| Needs an interface | Yes | No |
| Can't intercept | Methods that aren't in the interface | `final` classes, `final` and `private` methods |
| Used by | Spring, if configured for interfaces | Spring Boot by default, Hibernate, Mockito |

</details>

## Likely follow-ups

- **Why does Hibernate use proxies?** For lazy loading. `order.getCustomer()` returns an object that loads its data on first use.
- **Why must `@Configuration` classes not be `final`?** Spring creates a subclass, so that calls between `@Bean` methods return the same instance.

## Common trap

Thinking that the annotation itself does something. It's only a mark. Without the proxy, nothing happens.
