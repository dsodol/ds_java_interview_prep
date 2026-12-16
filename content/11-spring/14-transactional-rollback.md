---
id: transactional-rollback
title: When does @Transactional roll back?
level: medium
java: all versions
---

## Short answer

By default on `RuntimeException` and `Error`, but *not* on checked exceptions. Then the transaction is committed even though the method failed. Use `@Transactional(rollbackFor = Exception.class)` if that's not what you want. If you catch the exception inside the method, there's no rollback either.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.annotation.*;
import javax.sql.DataSource;
import java.io.IOException;

public class TransactionalRollback {
    @Configuration @EnableTransactionManagement @Import(Orders.class)
    static class AppConfig {
        @Bean DataSource dataSource() { var ds = new JdbcDataSource(); ds.setUrl("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); return ds; }
        @Bean JdbcClient jdbc(DataSource ds) { return JdbcClient.create(ds); }
        @Bean DataSourceTransactionManager transactions(DataSource ds) { return new DataSourceTransactionManager(ds); }
    }

    static class Orders {
        private final JdbcClient jdbc;
        Orders(JdbcClient jdbc) { this.jdbc = jdbc; }
        private void insert(String name) { jdbc.sql("insert into orders values (?)").param(name).update(); }

        @Transactional public void unchecked()                  { insert("unchecked"); throw new IllegalStateException(); }
        @Transactional public void checked() throws IOException { insert("checked"); throw new IOException(); }
        @Transactional(rollbackFor = Exception.class)
        public void checkedFixed() throws IOException           { insert("checkedFixed"); throw new IOException(); }
    }

    interface Call { void run() throws Exception; }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(AppConfig.class)) {
            JdbcClient jdbc = context.getBean(JdbcClient.class);
            Orders orders = context.getBean(Orders.class);
            jdbc.sql("create table orders (name varchar(50))").update();

            for (Call call : new Call[] {orders::unchecked, orders::checked, orders::checkedFixed}) {
                try { call.run(); } catch (Exception e) { /* expected */ }
            }
            System.out.println("saved: " + jdbc.sql("select name from orders").query(String.class).list());
        }
    }
}
```

```output
saved: [checked]
```

The order was saved, although the method ended with an exception.

**More reasons why a transaction doesn't do what you expect**

| Cause | Why |
|---|---|
| The method is called from the same class | The call doesn't go through the proxy |
| The method is `private` or `final` | The proxy can't intercept it |
| You created the object with `new` | There's no proxy |
| The work runs on another thread | The transaction belongs to the thread |
| The exception is caught inside | Spring never sees it |

**Keep transactions short.** Don't call other services inside. The database connection and the locks are held the whole time.

</details>

## Likely follow-ups

- **Where does `@Transactional` belong?** On the service layer, around one complete business operation. Not on controllers.
- **What does `readOnly = true` do?** Hibernate skips checking for changes, and some setups send the query to a read replica. It isn't real protection against writing.

## Common trap

Not knowing the rule for checked exceptions. It's one of the most popular Spring questions.
