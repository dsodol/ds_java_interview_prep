---
id: lazy-loading
title: What causes a LazyInitializationException?
level: medium
java: all versions
---

## Short answer

You access a relationship that hasn't been loaded, after the persistence context was closed. Hibernate has no connection any more to load it. Fetch what you need inside the transaction, with a `join fetch` or by creating a DTO there.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import org.hibernate.LazyInitializationException;
import java.util.*;

public class LazyLoading {
    @Entity(name = "Team") static class Team {
        @Id Long id = 1L;
        @ElementCollection List<String> members = new ArrayList<>(List.of("Ada", "Bob"));
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Team.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:lazy")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> em.persist(new Team()));

            Team team = factory.callInTransaction(em -> em.find(Team.class, 1L));
            try {
                team.members.size();                                    // the context is closed
            } catch (LazyInitializationException e) {
                System.out.println("failed outside the transaction");
            }

            Team loaded = factory.callInTransaction(em ->
                    em.createQuery("from Team t join fetch t.members", Team.class).getSingleResult());
            System.out.println(loaded.members.size());
        }
    }
}
```

```output
failed outside the transaction
2
```

**Defaults in JPA**

| Relationship | Default |
|---|---|
| `@OneToMany`, `@ManyToMany`, `@ElementCollection` | Lazy |
| `@ManyToOne`, `@OneToOne` | Eager |

Set `@ManyToOne(fetch = FetchType.LAZY)` everywhere, and load eagerly only in the queries that need it.

**"Open session in view"** is a Spring Boot setting that's on by default. It keeps the context open until the response is written, so the exception doesn't occur. The price: queries run while JSON is being created, where nobody expects them, and the database connection can be held for the whole request. Many teams turn it off with `spring.jpa.open-in-view=false`.

</details>

## Likely follow-ups

- **What does Hibernate put in place of a relationship that isn't loaded?** A proxy for single objects, and a special collection class for lists.
- **Why is `@OneToOne` sometimes loaded although it's lazy?** On the side without the foreign key, Hibernate has to check whether there's a partner at all, and that takes a query.

## Common trap

Setting `hibernate.enable_lazy_load_no_trans=true`. The exception goes away, but each access opens its own connection.
