---
id: jpa-batch
title: How do you insert 100,000 rows efficiently with JPA?
level: hard
java: all versions
---

## Short answer

Turn on JDBC batching, call `flush()` and `clear()` after each portion, and use a sequence for the IDs, because `IDENTITY` prevents batching. For really large amounts, use plain JDBC or the import tool of the database.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import org.hibernate.SessionFactory;

public class JpaBatch {
    @Entity(name = "Event") static class Event {
        @Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "event_seq")
        @SequenceGenerator(name = "event_seq", allocationSize = 50) Long id;
        String text;
        protected Event() {}
        Event(String text) { this.text = text; }
    }

    static long insert(int batchSize) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Event.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:batch" + batchSize)
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create")
                .property("hibernate.jdbc.batch_size", String.valueOf(batchSize))
                .property("hibernate.generate_statistics", "true").createEntityManagerFactory()) {
            long start = System.nanoTime();
            factory.runInTransaction(em -> {
                for (int i = 1; i <= 1000; i++) {
                    em.persist(new Event("event " + i));
                    if (i % 50 == 0) { em.flush(); em.clear(); }       // send them and free the memory
                }
            });
            var statistics = factory.unwrap(SessionFactory.class).getStatistics();
            System.out.println("inserted " + statistics.getEntityInsertCount());
            return factory.callInTransaction(em -> em.createQuery("select count(e) from Event e", Long.class).getSingleResult());
        }
    }

    public static void main(String[] args) {
        System.out.println(insert(50));
    }
}
```

```output
inserted 1000
1000
```

**Why is inserting one by one slow?** Each `INSERT` is a trip to the database and back. At 1 ms each, 100,000 rows take 100 seconds. With 50 per trip, it's about 2.

**Why doesn't `IDENTITY` work?** The database creates the ID during the insert, and Hibernate needs it right away. So it has to send every row on its own. With a sequence and `allocationSize = 50`, it gets 50 IDs at once.

**Without `clear()`,** all 100,000 entities stay in the persistence context, and each `flush` checks all of them. It gets slower and slower.

| Amount | Use |
|---|---|
| Up to a few thousand | JPA with batching |
| Up to millions | `JdbcTemplate.batchUpdate` |
| More | `COPY` in PostgreSQL, `LOAD DATA` in MySQL |

**For changes to many rows,** a single statement beats any loop: `update Event e set e.archived = true where e.createdAt < :date`.

</details>

## Likely follow-ups

- **What else can you set?** `hibernate.order_inserts=true` sorts by table, so batches aren't interrupted. For PostgreSQL, `reWriteBatchedInserts=true` in the address of the connection helps a lot.
- **Should it be one transaction?** Not for very large imports. Commit in portions and remember how far you got, so you can continue after an error.

## Common trap

Calling `repository.save()` in a loop without `@Transactional`. Each call is then a transaction of its own.
