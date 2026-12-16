---
id: ioc-di
title: What are inversion of control and dependency injection?
level: easy
java: all versions
---

## Short answer

Your classes don't create the objects they need. They declare them, and a container passes them in. That's dependency injection, one form of inversion of control: the framework controls the creation and calls your code. Classes become easier to test and to swap.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.context.annotation.*;
import org.springframework.stereotype.*;

public class IocDi {
    interface Greeter { String greet(String name); }

    @Component static class PoliteGreeter implements Greeter {
        public String greet(String name) { return "Good day, " + name; }
    }

    @Service static class WelcomeService {
        private final Greeter greeter;
        WelcomeService(Greeter greeter) { this.greeter = greeter; }     // says what it needs
        String welcome(String name) { return greeter.greet(name) + "!"; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(PoliteGreeter.class, WelcomeService.class)) {
            System.out.println(context.getBean(WelcomeService.class).welcome("Ada"));
        }
        // In a test, you don't need Spring at all:
        System.out.println(new WelcomeService(name -> "Hi " + name).welcome("Bob"));
    }
}
```

```output
Good day, Ada!
Hi Bob!
```

**What the container does**

1. It finds classes marked with `@Component` and methods marked with `@Bean`.
2. It works out the order from the dependencies.
3. It creates the objects, called *beans*, and passes them to each other.
4. It adds features such as transactions, and destroys the beans at the end.

`ApplicationContext` is the container you work with. `BeanFactory` is the simpler interface underneath.

</details>

## Likely follow-ups

- **What's the difference between IoC and DI?** IoC is the general idea that a framework calls you. DI is the concrete way to pass in dependencies.
- **Can you do DI without a framework?** Yes. Passing objects to constructors in `main` is enough for small programs.

## Common trap

Explaining it with annotations only. `@Autowired` is a detail. The point is that `WelcomeService` doesn't know which `Greeter` it gets.
