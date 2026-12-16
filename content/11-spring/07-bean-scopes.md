---
id: bean-scopes
title: Which bean scopes does Spring have?
level: medium
java: all versions
---

## Short answer

`singleton` is the default: one instance per container, shared by all threads. `prototype` gives a new instance each time you ask. For the web there are `request`, `session` and `application`. Since singletons are shared, they must not hold data that belongs to one request.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.context.annotation.*;
import org.springframework.stereotype.Component;

public class BeanScopes {
    @Component static class Shared {}
    @Component @Scope("prototype") static class Fresh {}

    @Component static class Broken {
        private String currentUser;                                  // shared by all requests!
        void login(String user)  { currentUser = user; }
        String page()            { return "Hello " + currentUser; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Shared.class, Fresh.class, Broken.class)) {
            System.out.println(context.getBean(Shared.class) == context.getBean(Shared.class));
            System.out.println(context.getBean(Fresh.class) == context.getBean(Fresh.class));

            Broken broken = context.getBean(Broken.class);
            broken.login("ada");
            broken.login("bob");                                     // a second request arrives
            System.out.println(broken.page());                       // ada sees this
        }
    }
}
```

```output
true
false
Hello bob
```

| Scope | One instance per |
|---|---|
| `singleton` | Container |
| `prototype` | Request to the container, for example each injection |
| `request` | HTTP request |
| `session` | User session |
| `application` | Web application |

**Is a singleton bean thread-safe?** Only if you write it that way. Beans with no changing fields are. That's true for most services.

**Spring singleton or singleton pattern?** The pattern means one instance per class loader, enforced by the class. In Spring, it's one per container and bean definition. You can create another with `new` whenever you like.

</details>

## Likely follow-ups

- **Does Spring destroy prototype beans?** No. It creates them and then forgets them. `@PreDestroy` isn't called.
- **When are singletons created?** At startup, unless they're marked `@Lazy`. That's good, because errors in the configuration show up right away.
- **Is a Spring singleton the same as the singleton pattern?** No. Spring creates one object for each bean definition and container. The pattern allows only one for each class loader, and the class enforces that itself.

## Common trap

Storing request data in a field of a controller. It works as long as one person tests it.
