---
id: n-plus-one
title: What is the N+1 problem, and how do you fix it?
level: medium
java: all versions
---

## Short answer

You load N objects with one query, then each access to a relationship runs another, so N+1 in total. With 1,000 orders, that's 1,001 round trips. Load the relationship together with a `join fetch` or an entity graph, or use a DTO query.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import java.util.List;

public class NPlusOne {
    @Entity(name = "Customer") static class Customer {
        @Id Long id; String name;
        protected Customer() {}
        Customer(Long id) { this.id = id; this.name = "c" + id; }
        public String getName() { return name; }                        // loads the proxy, reading the field wouldn't
    }
    @Entity(name = "Purchase") static class Purchase {
        @Id Long id;
        @ManyToOne(fetch = FetchType.LAZY) Customer customer;
        protected Purchase() {}
        Purchase(Long id, Customer customer) { this.id = id; this.customer = customer; }
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Customer.class).managedClass(Purchase.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:nplus")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create")
                .property("hibernate.generate_statistics", "true").createEntityManagerFactory()) {
            factory.runInTransaction(em -> {
                for (long i = 1; i <= 10; i++) {
                    Customer c = new Customer(i);
                    em.persist(c);
                    em.persist(new Purchase(i, c));
                }
            });
            var statistics = factory.unwrap(SessionFactory.class).getStatistics();
            for (String query : List.of("from Purchase", "from Purchase p join fetch p.customer")) {
                statistics.clear();
                factory.runInTransaction(em -> {
                    int letters = 0;
                    for (Purchase p : em.createQuery(query, Purchase.class).getResultList()) letters += p.customer.getName().length();
                });
                System.out.println(statistics.getPrepareStatementCount() + " statements for: " + query);
            }
        }
    }
}
```

```output
11 statements for: from Purchase
1 statements for: from Purchase p join fetch p.customer
```

| Solution | Good when |
|---|---|
| `join fetch` in the query | You need the relationship in this one place |
| `@EntityGraph` on a repository method | The same, without writing the query |
| A DTO query: `select new OrderRow(p.id, c.name)` | You only display data. Usually the fastest |
| `hibernate.default_batch_fetch_size=50` | A general safety net: loads the missing ones in groups |

**`EAGER` isn't a solution.** With a JPQL query, Hibernate still loads the relationship with extra queries, and now you can't turn it off.

**A detail in the sample:** it calls `getName()`. A customer that isn't loaded yet is a proxy, and only a method call makes it load. Reading the field `name` directly would give `null`.

**Two limits of `join fetch`**

- With two `List`s at once, Hibernate reports a `MultipleBagFetchException`. With sets it works, but the rows multiply.
- Together with paging over a collection, Hibernate loads *everything* and cuts the page in memory. Load the page of IDs first, then the data.

</details>

## Likely follow-ups

- **How do you notice it?** Log the SQL in development, or count the statements in tests as above. In production, a tracing tool shows many identical short queries.
- **Can it happen without JPA?** Of course. Any loop with a query or a service call inside has the same problem.

## Common trap

Offering `FetchType.EAGER` as the fix. It makes the problem worse and affects every query for that entity.
