---
id: scenario-double-payment
title: A customer was charged twice. How do you prevent it?
level: hard
java: any
---

## Short answer

Make the operation idempotent. The client creates a unique key for each purchase and sends it with every attempt. The server stores the key with a unique constraint in the database, and answers repeated requests with the first result.

<details>
<summary><strong>Deep dive</strong></summary>

**How it happens**

- The customer clicks twice.
- The answer gets lost on the way. The client sees a timeout and tries again, although the first attempt worked.
- A message broker delivers a message twice. Most guarantee "at least once".

You can't prevent repeated requests. You can make them harmless.

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.simple.JdbcClient;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

public class ScenarioDoublePayment {
    static final AtomicInteger charges = new AtomicInteger();
    final JdbcClient jdbc;
    ScenarioDoublePayment(JdbcClient jdbc) { this.jdbc = jdbc; }

    String pay(String key, int cents) {
        try {
            jdbc.sql("insert into payment (idem_key, cents, status) values (?, ?, 'PENDING')").params(key, cents).update();
        } catch (DuplicateKeyException e) {
            return "already " + jdbc.sql("select status from payment where idem_key = ?").param(key).query(String.class).single();
        }
        charges.incrementAndGet();                               // call the payment provider, with the same key
        jdbc.sql("update payment set status = 'PAID' where idem_key = ?").param(key).update();
        return "PAID";
    }

    public static void main(String[] args) {
        var ds = new JdbcDataSource();
        ds.setUrl("jdbc:h2:mem:pay;DB_CLOSE_DELAY=-1");
        JdbcClient jdbc = JdbcClient.create(ds);
        jdbc.sql("create table payment (idem_key varchar(36) primary key, cents int, status varchar(10))").update();

        var service = new ScenarioDoublePayment(jdbc);
        String key = UUID.randomUUID().toString();               // created once, when the form is opened
        System.out.println(service.pay(key, 500));
        System.out.println(service.pay(key, 500));
        System.out.println("charged " + charges.get() + " time");
    }
}
```

```output
PAID
already PAID
charged 1 time
```

**Why the order matters:** insert first, then charge. "Check whether it exists, then insert" has a gap in which a second request can slip through. The unique constraint closes it, even with several servers.

**What if the server crashes after charging and before saving `PAID`?** The entry stays `PENDING`. A job has to ask the provider for the status of that key. You can't make two systems change at exactly the same moment, so you need this kind of repair.

</details>

## Likely follow-ups

- **Why isn't it enough to disable the button?** It helps against double clicks, but not against timeouts, the back button or other clients.
- **How do you handle duplicate messages?** The same way: store the message ID in the same transaction as the change, with a unique constraint.
- **How long do you keep the keys?** Longer than anyone might retry. 24 hours or a few days are common.

## Common trap

"We use exactly-once delivery." It doesn't exist across systems in general. What you get is *at least once* plus processing that can be repeated.
