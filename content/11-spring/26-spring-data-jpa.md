---
id: spring-data-jpa
title: What does Spring Data JPA do for you?
level: medium
java: all versions
---

## Short answer

You write an interface, and Spring creates the implementation: standard methods such as `save` and `findById`, queries from method names, your own with `@Query`, plus paging and sorting. With projections, you load only the columns you need.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.support.JpaRepositoryFactory;
import java.util.List;

public class SpringDataJpa {
    @Entity(name = "Book") public static class Book {
        @Id @GeneratedValue Long id; String title; int pages;
        protected Book() {}
        Book(String title, int pages) { this.title = title; this.pages = pages; }
        public String getTitle() { return title; }
        public int getPages()    { return pages; }
    }
    public record TitleOnly(String title) {}

    public interface BookRepository extends JpaRepository<Book, Long> {
        List<Book> findByPagesGreaterThanOrderByTitle(int pages);             // a query from the name
        @Query("select avg(b.pages) from Book b") double averagePages();      // your own query
        Slice<TitleOnly> findByPagesLessThan(int pages, Pageable page);       // only the title, in pages
        boolean existsByTitle(String title);
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Book.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:data")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> {
                var books = new JpaRepositoryFactory(em).getRepository(BookRepository.class);   // Spring Boot does this
                books.saveAll(List.of(new Book("Dune", 600), new Book("Emma", 450), new Book("Ada", 500)));

                System.out.println(books.findByPagesGreaterThanOrderByTitle(460).stream().map(Book::getTitle).toList());
                System.out.println(Math.round(books.averagePages()) + " " + books.existsByTitle("Emma"));
                Slice<TitleOnly> page = books.findByPagesLessThan(1000, PageRequest.of(0, 2, Sort.by("title")));
                System.out.println(page.getContent() + " more: " + page.hasNext());
            });
        }
    }
}
```

```output
[Ada, Dune]
517 true
[TitleOnly[title=Ada], TitleOnly[title=Dune]] more: true
```

| Interface | Adds |
|---|---|
| `CrudRepository` | Save, find, delete |
| `PagingAndSortingRepository` | Pages and sorting |
| `JpaRepository` | Lists as results, `flush`, deleting in batches |

**`Page` or `Slice`?** A `Page` also counts all results, which takes a second query. A `Slice` only knows whether there's more.

**For changes with `@Query`,** add `@Modifying` and a transaction. The persistence context doesn't notice such changes.

**For searches with optional filters,** use `Specification` or Querydsl. A name such as `findByNameAndCityAndStatusOrderByDate` is a sign that you should use `@Query`.

**Created and changed dates** are filled in with `@CreatedDate` and `@LastModifiedDate`, if you turn on `@EnableJpaAuditing`.

</details>

## Likely follow-ups

- **How does Spring implement the interface?** At startup it creates a proxy and turns each method into a query. Mistakes in a name are therefore found at startup.
- **What other Spring Data projects are there?** JDBC (simpler, without lazy loading), MongoDB, Redis, Elasticsearch. The repositories look the same.

## Common trap

`findAll()` on a large table. It loads everything. Ask for pages.
