---
id: optimistic-locking
title: What is the difference between optimistic and pessimistic locking?
level: medium
java: all versions
---

## Short answer

Optimistic locking assumes that conflicts are rare. A version number is checked when saving, and the second one to save gets an error. Pessimistic locking locks the row when reading, with `SELECT ... FOR UPDATE`, and others have to wait. Both prevent lost updates.

<details>
<summary><strong>Deep dive</strong></summary>

**The problem:** Ada and Bob open the same product. Ada changes the price, Bob changes the text. Whoever saves last overwrites the other's work without noticing.

```java spring
import jakarta.persistence.*;

public class OptimisticLocking {
    @Entity(name = "Product") static class Product {
        @Id Long id = 1L;
        int price = 10;
        @Version int version;                                          // this is all it takes
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Product.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:locking")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> em.persist(new Product()));

            Product ada = factory.callInTransaction(em -> em.find(Product.class, 1L));
            Product bob = factory.callInTransaction(em -> em.find(Product.class, 1L));

            ada.price = 12;
            factory.runInTransaction(em -> em.merge(ada));
            bob.price = 9;
            try {
                factory.runInTransaction(em -> em.merge(bob));
            } catch (OptimisticLockException e) {
                System.out.println("bob must load the product again");
            }
            factory.runInTransaction(em -> {
                Product p = em.find(Product.class, 1L);
                System.out.println("price " + p.price + ", version " + p.version);
            });
        }
    }
}
```

```output
bob must load the product again
price 12, version 1
```

The SQL behind it is `update product set price = ?, version = 1 where id = 1 and version = 0`. If no row was changed, someone else was faster.

| | Optimistic | Pessimistic |
|---|---|---|
| Good when | Conflicts are rare, or users think for a long time | Many want the same row at the same time |
| Cost | Someone has to repeat the work | Waiting, and possibly deadlocks |
| In JPA | `@Version` | `LockModeType.PESSIMISTIC_WRITE` |

**A third way is often the simplest:** let the database do the calculation. `update item set stock = stock - 1 where id = ? and stock > 0` needs no lock in your code. If the result is 0 rows, it was sold out.

</details>

## Likely follow-ups

- **How does this work with a web page?** Send the version along with the form and back again when saving. Otherwise you compare with the version you just loaded, and the check is useless.
- **What do you do about the error?** If a person made the change, show both versions. If it's a program, try again with fresh data, a few times at most.

## Common trap

Holding a pessimistic lock while a user fills in a form. They may go to lunch.
