---
id: spring-async
title: What should you watch out for with @Async?
level: medium
java: all versions
---

## Short answer

The method runs on another thread, through a proxy. So calls within the same class aren't asynchronous, transactions and the security context don't carry over, and exceptions from `void` methods only show up in the log. Return a `CompletableFuture` to get results and errors.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import java.util.concurrent.*;

public class SpringAsync {
    @Configuration @EnableAsync @Import(Mailer.class)
    static class AppConfig {
        @Bean ThreadPoolTaskExecutor taskExecutor() {
            var executor = new ThreadPoolTaskExecutor();
            executor.setCorePoolSize(2);
            executor.setQueueCapacity(100);                    // set a limit
            executor.setThreadNamePrefix("mail-");
            return executor;
        }
    }

    static class Mailer {
        @Async public CompletableFuture<String> send(String to) {
            if (to.isBlank()) throw new IllegalArgumentException("no address");
            return CompletableFuture.completedFuture(thread());
        }
        public String sendInside() { return send("ada").join(); }     // same class: no proxy
        private String thread() { return Thread.currentThread().getName().startsWith("mail-") ? "mail thread" : "caller's thread"; }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            Mailer mailer = context.getBean(Mailer.class);
            System.out.println(mailer.send("ada").join());
            System.out.println(mailer.sendInside());
            try {
                mailer.send(" ").join();
            } catch (CompletionException e) {
                System.out.println("error reaches the caller: " + e.getCause().getMessage());
            }
        }
    }
}
```

```output
mail thread
caller's thread
error reaches the caller: no address
```

**The executor matters.** Spring Boot's default has 8 threads and an unlimited queue. If the mail server is slow, thousands of tasks collect in memory, and all of them are lost on a restart.

**For work that must not be lost,** `@Async` isn't enough. Write the task to the database in the same transaction, and let a separate job or message broker deliver it. This is known as the *outbox pattern*.

**With virtual threads** (`spring.threads.virtual.enabled=true`), Boot uses a new virtual thread for each task. Then limit the calls to other systems yourself.

</details>

## Likely follow-ups

- **Why is data missing when an `@Async` method starts right after a save?** The transaction of the caller may not be committed yet. Start it after the commit, with `@TransactionalEventListener`.
- **How do you pass on the logging context?** With a `TaskDecorator` on the executor that copies it.

## Common trap

Adding `@Async` without `@EnableAsync`. Everything works, only not asynchronously, and nobody notices.
