---
id: bean-lifecycle
title: What happens during the life of a Spring bean?
level: medium
java: all versions
---

## Short answer

Spring creates the object, injects its dependencies, and calls `@PostConstruct`. Then it may replace the bean with a proxy, for example for transactions. When the application stops, it calls `@PreDestroy`.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.*;
import org.springframework.context.event.*;
import org.springframework.stereotype.Component;

public class BeanLifecycle {
    @Component static class Cache implements InitializingBean, DisposableBean {
        Cache(Source source)               { System.out.println("1 constructor, dependencies are here"); }
        public void afterPropertiesSet()   { System.out.println("3 initialize"); }
        @EventListener(ContextRefreshedEvent.class)
        void ready()                       { System.out.println("5 all beans are ready"); }
        public void destroy()              { System.out.println("6 clean up"); }
    }
    @Component static class Source {}

    static class Watcher implements BeanPostProcessor {
        public Object postProcessBeforeInitialization(Object bean, String name) { if (bean instanceof Cache) System.out.println("2 before initialization"); return bean; }
        public Object postProcessAfterInitialization(Object bean, String name)  { if (bean instanceof Cache) System.out.println("4 proxies are created here"); return bean; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Watcher.class, Source.class, Cache.class)) { }
    }
}
```

```output
1 constructor, dependencies are here
2 before initialization
3 initialize
4 proxies are created here
5 all beans are ready
6 clean up
```

The example uses interfaces. In your own code, use the annotations `@PostConstruct` and `@PreDestroy`. They run in the same places and don't tie your class to Spring.

**`BeanPostProcessor`** is how Spring adds most of its features. It sees every bean and may return a different object, such as a proxy for `@Transactional` or `@Async`.

**What to use when**

- Simple preparation: `@PostConstruct`
- Work that needs the complete application: `ApplicationRunner`, or an `@EventListener` for `ApplicationReadyEvent`

</details>

## Likely follow-ups

- **Why doesn't `@Transactional` work on a `@PostConstruct` method?** At that moment the proxy doesn't exist yet.
- **In what order are beans destroyed?** In reverse order: a bean goes before the ones it depends on.

## Common trap

Loading a large amount of data in `@PostConstruct`. The application can't start until that's finished, and if it fails, it doesn't start at all.
