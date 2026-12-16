---
id: jpa-projections
title: What are projections, and when do you use the Criteria API?
level: medium
java: all versions
---

## Short answer

A projection loads only certain columns into a record or DTO, not whole entities. That's faster and needs less memory. The Criteria API builds queries step by step in Java, which helps when the conditions change from request to request.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import jakarta.persistence.criteria.*;
import java.util.*;

public class JpaProjections {
    @Entity(name = "Film") static class Film {
        @Id Long id; String title; int year; @Column(length = 10_000) String script;
        protected Film() {}
        Film(long id, String title, int year) { this.id = id; this.title = title; this.year = year; }
    }
    public record FilmRow(String title, int year) {}

    static List<String> search(EntityManager em, String title, Integer fromYear) {        // both are optional
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<String> q = cb.createQuery(String.class);
        Root<Film> film = q.from(Film.class);
        List<Predicate> conditions = new ArrayList<>();
        if (title != null)    conditions.add(cb.like(film.get("title"), "%" + title + "%"));
        if (fromYear != null) conditions.add(cb.greaterThanOrEqualTo(film.get("year"), fromYear));
        q.select(film.get("title")).where(conditions).orderBy(cb.asc(film.get("title")));
        return em.createQuery(q).getResultList();
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Film.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:films;NON_KEYWORDS=YEAR")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> { em.persist(new Film(1, "Alien", 1979)); em.persist(new Film(2, "Aliens", 1986)); em.persist(new Film(3, "Heat", 1995)); });
            factory.runInTransaction(em -> {
                System.out.println(em.createQuery("select f.title, f.year from Film f where f.year > 1990", FilmRow.class).getResultList());
                System.out.println(search(em, "Alien", null) + " " + search(em, "Alien", 1980) + " " + search(em, null, null).size());
            });
        }
    }
}
```

```output
[FilmRow[title=Heat, year=1995]]
[Alien, Aliens] [Aliens] 3
```

| | Entity | Projection |
|---|---|---|
| Loads | All columns | Only what you name |
| Tracked for changes | Yes | No |
| Good for | Changing data | Displaying it, lists, reports |

**The Criteria API is hard to read.** With Spring Data, `Specification` makes it easier. Querydsl is a popular alternative. For a fixed query, use JPQL.

**JSON and relationships:** if an order contains its customer and the customer all orders, turning it into JSON goes round in circles until the stack overflows. `@JsonIgnore` or `@JsonManagedReference` stop that. The better answer is not to return entities at all, but projections.

</details>

## Likely follow-ups

- **Can you write plain SQL with JPA?** Yes, `createNativeQuery`. For features that JPQL doesn't have.
- **What does `refresh()` do?** It reads an entity from the database again and throws away your changes.

## Common trap

Loading 1,000 entities with 40 columns to show a list of names.
