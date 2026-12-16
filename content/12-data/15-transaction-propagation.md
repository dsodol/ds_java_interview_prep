---
id: transaction-propagation
title: What is the difference between REQUIRED and REQUIRES_NEW?
level: hard
java: all versions
---

## Short answer

`REQUIRED`, the default, joins a running transaction or starts one. Everything succeeds or fails together. `REQUIRES_NEW` pauses the current one and starts its own, which is committed separately, for example for an audit log that must be kept even if the rest fails.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.transaction.annotation.*;
import javax.sql.DataSource;

public class TransactionPropagation {
    @Configuration @EnableTransactionManagement @Import({Orders.class, Steps.class})
    static class AppConfig {
        @Bean DataSource dataSource() { var ds = new JdbcDataSource(); ds.setUrl("jdbc:h2:mem:prop;DB_CLOSE_DELAY=-1"); return ds; }
        @Bean JdbcClient jdbc(DataSource ds) { return JdbcClient.create(ds); }
        @Bean DataSourceTransactionManager transactions(DataSource ds) { return new DataSourceTransactionManager(ds); }
    }

    static class Steps {
        private final JdbcClient jdbc;
        Steps(JdbcClient jdbc) { this.jdbc = jdbc; }
        void insert(String text) { jdbc.sql("insert into log values (?)").param(text).update(); }

        @Transactional(propagation = Propagation.REQUIRES_NEW) public void audit(String text) { insert(text); }
        @Transactional public void failing() { throw new IllegalStateException("step failed"); }
    }

    static class Orders {
        private final Steps steps;
        Orders(Steps steps) { this.steps = steps; }

        @Transactional public void withAudit() {
            steps.insert("order 1");
            steps.audit("audit 1");
            throw new IllegalStateException();
        }
        @Transactional public void catchesError() {
            steps.insert("order 2");
            try { steps.failing(); } catch (IllegalStateException e) { /* "it's fine, we go on" */ }
        }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            JdbcClient jdbc = context.getBean(JdbcClient.class);
            Orders orders = context.getBean(Orders.class);
            jdbc.sql("create table log (text varchar(50))").update();

            try { orders.withAudit(); } catch (IllegalStateException e) { }
            System.out.println(jdbc.sql("select text from log").query(String.class).list());

            try { orders.catchesError(); } catch (UnexpectedRollbackException e) { System.out.println("rolled back anyway"); }
            System.out.println(jdbc.sql("select text from log").query(String.class).list());
        }
    }
}
```

```output
[audit 1]
rolled back anyway
[audit 1]
```

**The second case surprises many people.** The outer method catches the exception, but the inner one had joined the same transaction. Its proxy has already marked the transaction as "can only be rolled back". At the end, Spring reports an `UnexpectedRollbackException`.

| Propagation | With a transaction | Without one |
|---|---|---|
| `REQUIRED` | Joins | Starts one |
| `REQUIRES_NEW` | Pauses it, starts its own | Starts one |
| `NESTED` | Sets a savepoint | Starts one |
| `MANDATORY` | Joins | Fails |
| `SUPPORTS` | Joins | Runs without |
| `NOT_SUPPORTED` | Pauses it | Runs without |
| `NEVER` | Fails | Runs without |

**`REQUIRES_NEW` needs a second connection** while the first is held. With 10 connections and 10 such requests at the same time, each waits for a second one, and everything stops.

</details>

## Likely follow-ups

- **How does `NESTED` differ from `REQUIRES_NEW`?** It's a part of the outer transaction with a savepoint. An error only undoes the inner part, but if the outer one fails, all is lost. It isn't supported with JPA.
- **What happens if both methods are in the same class?** The call skips the proxy, and the annotation on the inner one has no effect.

## Common trap

Using `REQUIRES_NEW` to get rid of an `UnexpectedRollbackException`. Ask first whether the two steps belong together.
