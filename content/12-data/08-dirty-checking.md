---
id: dirty-checking
title: What is the persistence context, and what is dirty checking?
level: medium
java: all versions
---

## Short answer

The persistence context remembers every entity loaded in a transaction, together with its original state. At the end, Hibernate compares the two and writes an `UPDATE` for whatever changed. Within one context, each row has exactly one object.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import org.hibernate.SessionFactory;

public class DirtyChecking {
    @Entity(name = "Item") static class Item {
        @Id Long id;
        int stock;
        protected Item() {}
        Item(Long id, int stock) { this.id = id; this.stock = stock; }
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Item.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:dirty")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create")
                .property("hibernate.generate_statistics", "true").createEntityManagerFactory()) {
            var statistics = factory.unwrap(SessionFactory.class).getStatistics();
            factory.runInTransaction(em -> em.persist(new Item(1L, 10)));

            statistics.clear();
            factory.runInTransaction(em -> {
                Item first = em.find(Item.class, 1L);
                Item second = em.find(Item.class, 1L);                  // no second SELECT
                System.out.println("same object: " + (first == second));
                first.stock = 9;                                        // no save() anywhere
            });
            System.out.println("statements: " + statistics.getPrepareStatementCount());
            factory.runInTransaction(em -> System.out.println("stock: " + em.find(Item.class, 1L).stock));
        }
    }
}
```

```output
same object: true
statements: 2
stock: 9
```

Two statements: one `SELECT` and one `UPDATE`.

**When are the changes written?** At commit, when you call `flush()`, and before a query that could be affected by them.

**Problems this can cause**

- **Memory:** load 100,000 entities in one transaction, and all of them stay there, each with a copy of its original state. Work in portions and call `clear()` in between.
- **Unexpected updates:** a setter called inside a transaction ends up in the database, even if you only wanted to change the object for display.
- **Bulk changes:** `update Item i set i.stock = 0` goes directly to the database. Objects that are already loaded don't notice.

The persistence context is also called the *first-level cache*. It can't be turned off.

</details>

## Likely follow-ups

- **What is the second-level cache?** An optional cache that all transactions share. It helps with data that's read often and rarely changed. With several servers, you have to think about old data.
- **How do you avoid the cost for pure reading?** With `@Transactional(readOnly = true)`, or better, by loading only the columns you need into a DTO.

## Common trap

Thinking that `save()` is what writes to the database. Inside a transaction, every change to a managed entity is written.
