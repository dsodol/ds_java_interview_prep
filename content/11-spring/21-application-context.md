---
id: application-context
title: What is the difference between BeanFactory and ApplicationContext?
level: easy
java: all versions
---

## Short answer

`BeanFactory` is the basic container that creates and connects beans. `ApplicationContext` extends it with events, messages in several languages, profiles and AOP, and creates all singletons at startup. You practically always use `ApplicationContext`.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.beans.factory.NoSuchBeanDefinitionException;
import org.springframework.beans.factory.support.*;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class ApplicationContextDemo {
    static class Engine { Engine() { System.out.println("engine created"); } }
    static class Missing {}

    public static void main(String[] args) {
        var factory = new DefaultListableBeanFactory();
        factory.registerBeanDefinition("engine", BeanDefinitionBuilder.rootBeanDefinition(Engine.class).getBeanDefinition());
        System.out.println("factory is ready");
        factory.getBean(Engine.class);                            // created only now

        try (var context = new AnnotationConfigApplicationContext(Engine.class)) {
            System.out.println("context is ready");               // the engine already exists
            try {
                context.getBean(Missing.class);
            } catch (NoSuchBeanDefinitionException e) {
                System.out.println("no such bean: " + e.getBeanType().getSimpleName());
            }
        }
    }
}
```

```output
factory is ready
engine created
engine created
context is ready
no such bean: Missing
```

**Ways to describe beans**

| Way | Today |
|---|---|
| Annotations: `@Component` and scanning | The usual choice for your own classes |
| Java configuration: `@Bean` | For classes from libraries |
| XML | Only in old projects |

**"Autowiring"** means that Spring finds the matching bean by itself: by type first, then by `@Qualifier`, then by the name of the parameter or field.

**If you get a `NoSuchBeanDefinitionException`,** check in this order: does the class have an annotation? Is it in a package that's scanned? Does a profile or condition exclude it? Is the configuration imported?

**The big picture of Spring:** Core (container, AOP), Data access (transactions, JDBC, ORM), Web (MVC, WebFlux) and Test. Around it are projects such as Boot, Data, Security, Cloud and Batch.

</details>

## Likely follow-ups

- **Why is creating everything at startup good?** Mistakes in the configuration show up right away and not with the first user.
- **Does Spring support the standard annotations?** Yes: `@Inject` and `@Named` from `jakarta.inject` work like `@Autowired` and `@Qualifier`.
- **What are JNDI and EJB, which you meet in old projects?** JNDI is a directory in the application server where you look up things such as a `DataSource`. EJBs are business objects managed by the server. Spring became popular as the simpler alternative.

## Common trap

Fetching beans with `context.getBean(...)` in normal code. Let Spring inject them.
