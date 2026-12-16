---
id: entity-states
title: What states can a JPA entity have?
level: medium
java: all versions
---

## Short answer

*New*: a plain object, unknown to JPA. *Managed*: connected to a persistence context, and changes are saved automatically. *Detached*: it was managed, but the context is closed, so changes are ignored. *Removed*: it will be deleted at the end of the transaction.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;

public class EntityStates {
    @Entity(name = "Product") static class Product {
        @Id Long id;
        String name;
        protected Product() {}
        Product(Long id, String name) { this.id = id; this.name = name; }
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Product.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:states")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {

            Product tea = new Product(1L, "tea");                       // new
            factory.runInTransaction(em -> {
                em.persist(tea);                                        // managed
                tea.name = "green tea";                                 // saved, without any further call
            });
            tea.name = "black tea";                                     // detached: not saved
            factory.runInTransaction(em -> System.out.println(em.find(Product.class, 1L).name));

            factory.runInTransaction(em -> {
                Product copy = em.merge(tea);                           // copies the state into a managed object
                System.out.println((copy == tea) + " " + em.contains(tea) + " " + em.contains(copy));
            });
            factory.runInTransaction(em -> System.out.println(em.find(Product.class, 1L).name));
        }
    }
}
```

```output
green tea
false false true
black tea
```

| Method | From | To |
|---|---|---|
| `persist` | New | Managed |
| `find`, query | In the database | Managed |
| End of the transaction, `detach`, `clear` | Managed | Detached |
| `merge` | Detached | Returns a *managed copy* |
| `remove` | Managed | Removed |

**What `save()` does in Spring Data JPA:** it calls `persist` if the entity is new, and `merge` otherwise. If you assign the ID yourself, Spring can't tell that it's new. It calls `merge`, which first runs an unnecessary `SELECT`. Implement `Persistable` to avoid that.

</details>

## Likely follow-ups

- **Do you need to call `save()` after changing a managed entity?** No. Inside a transaction, the change is found and written anyway.
- **What does `flush` do?** It sends the pending SQL to the database. The transaction stays open and can still be rolled back.
- **Is there a difference between `EntityManager` and Hibernate's `Session`?** `Session` is Hibernate's version and extends `EntityManager` with more methods. `EntityManager` is the standard.

## Common trap

Continuing to work with the old object after `merge`. Only the returned one is managed.
