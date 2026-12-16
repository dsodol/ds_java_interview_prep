---
id: jpa-hibernate
title: What is the relationship between JPA, Hibernate and Spring Data JPA?
level: easy
java: all versions
---

## Short answer

JPA is a specification: interfaces and annotations for mapping objects to tables. Hibernate is the most used implementation. Spring Data JPA sits on top and writes repositories for you from interfaces. Underneath, everything goes through JDBC.

<details>
<summary><strong>Deep dive</strong></summary>

```
your code
  └─ Spring Data JPA    interface OrderRepository extends JpaRepository<Order, Long>
      └─ JPA            EntityManager, @Entity, JPQL
          └─ Hibernate  creates the SQL, keeps track of changes
              └─ JDBC   sends it to the database
```

```java spring
import jakarta.persistence.*;
import java.util.List;

public class JpaHibernate {
    @Entity(name = "Book") static class Book {
        @Id @GeneratedValue Long id;
        @Column(nullable = false) String title;
        int pages;
        protected Book() {}                                          // JPA needs this one
        Book(String title, int pages) { this.title = title; this.pages = pages; }
    }

    public static void main(String[] args) {
        try (EntityManagerFactory factory = new PersistenceConfiguration("demo").managedClass(Book.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:books")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create")
                .createEntityManagerFactory()) {

            factory.runInTransaction(em -> {
                em.persist(new Book("Dune", 600));
                em.persist(new Book("Emma", 450));
            });
            factory.runInTransaction(em -> {
                List<String> long_ = em.createQuery("select b.title from Book b where b.pages > :min", String.class)
                        .setParameter("min", 500).getResultList();
                System.out.println(long_);
            });
        }
    }
}
```

```output
[Dune]
```

**JPQL** looks like SQL, but works with classes and fields, not tables and columns.

**In Spring Data JPA,** the same query is a method name: `List<Book> findByPagesGreaterThan(int min)`. For anything longer, write `@Query`.

**When not to use JPA:** for reports with large queries, for mass changes, or if you want full control over the SQL. `JdbcClient` or jOOQ fit better there. Both can be used in the same project.

</details>

## Likely follow-ups

- **What does an entity need?** `@Entity`, an `@Id`, and a constructor without arguments that isn't private. The class shouldn't be `final`.
- **What's the difference between `JpaRepository` and `CrudRepository`?** `JpaRepository` adds sorting, pages, `flush` and returns lists.

## Common trap

Saying "we use JPA instead of SQL". You still have to know which SQL comes out. Most performance problems come from not looking.
