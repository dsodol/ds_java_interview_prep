---
id: outbox-pattern
title: How do you save data and send a message reliably?
level: hard
java: any
---

## Short answer

With the outbox pattern. In the same database transaction, you save the order and write the message to an `outbox` table. A separate process reads the table and sends the messages. So there's never one without the other.

<details>
<summary><strong>Deep dive</strong></summary>

**The problem** is called *dual write*:

```
save(order);          // works
kafka.send(event);    // the server crashes here: the order exists, and nobody knows
```

In the other order, it's just as bad: the event is out, and the order was never saved.

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import java.util.*;

public class OutboxPattern {
    public static void main(String[] args) {
        var ds = new JdbcDataSource();
        ds.setUrl("jdbc:h2:mem:outbox;DB_CLOSE_DELAY=-1");
        JdbcClient jdbc = JdbcClient.create(ds);
        TransactionTemplate tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
        jdbc.sql("create table orders (id int primary key)").update();
        jdbc.sql("create table outbox (id int auto_increment primary key, event varchar(50), sent boolean default false)").update();
        List<String> broker = new ArrayList<>();                          // stands for Kafka

        for (int id : new int[] {1, 2}) {
            try {
                tx.executeWithoutResult(s -> {
                    jdbc.sql("insert into orders values (?)").param(id).update();
                    jdbc.sql("insert into outbox (event) values (?)").param("OrderPlaced " + id).update();
                    if (id == 2) throw new IllegalStateException("something fails");
                });
            } catch (IllegalStateException e) { System.out.println("order " + id + " rolled back"); }
        }

        for (var row : jdbc.sql("select id, event from outbox where not sent order by id").query().listOfRows()) {   // the relay
            broker.add((String) row.get("EVENT"));
            jdbc.sql("update outbox set sent = true where id = ?").param(row.get("ID")).update();
        }
        System.out.println(broker);
    }
}
```

```output
order 2 rolled back
[OrderPlaced 1]
```

**Two ways to read the table**

| | Polling | Change data capture |
|---|---|---|
| How | A job asks every second | Debezium reads the log of the database |
| Advantage | Simple | Almost immediate, no extra queries |
| Disadvantage | Delay, load on the database | One more system to run |

**The relay can crash** after sending and before marking. Then the message is sent again. So receivers must be idempotent, for example with an *inbox* table that stores the IDs they've already handled.

**Several relays:** use `FOR UPDATE SKIP LOCKED`, and think about the order of messages.

</details>

## Likely follow-ups

- **Isn't `@TransactionalEventListener` enough?** No. It runs after the commit, but if the server crashes at that moment, the event is lost.
- **Does a Kafka transaction help?** Only between Kafka topics. The database isn't part of it.

## Common trap

Wrapping both calls in `@Transactional`. The database can roll back. A message that's already been sent can't.
