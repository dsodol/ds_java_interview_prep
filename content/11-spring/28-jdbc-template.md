---
id: jdbc-template
title: What is JdbcTemplate good for?
level: easy
java: all versions
---

## Short answer

It takes over the routine work of JDBC: opening and closing, looping over results, and translating errors into Spring's exceptions. You write only the SQL and how to turn a row into an object. `JdbcClient`, since Spring 6.1, is the newer and simpler version.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.h2.jdbcx.JdbcDataSource;
import org.springframework.dao.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import java.util.List;

public class JdbcTemplateDemo {
    record City(String name, int people) {}

    public static void main(String[] args) {
        var ds = new JdbcDataSource();
        ds.setUrl("jdbc:h2:mem:cities;DB_CLOSE_DELAY=-1");
        JdbcTemplate jdbc = new JdbcTemplate(ds);
        jdbc.execute("create table city (name varchar(30) primary key, people int)");
        jdbc.batchUpdate("insert into city values (?, ?)", List.of(new Object[] {"Oslo", 700}, new Object[] {"Bergen", 290}));

        List<City> large = jdbc.query("select * from city where people > ?", (row, n) -> new City(row.getString("name"), row.getInt("people")), 500);
        System.out.println(large);

        JdbcClient client = JdbcClient.create(ds);                          // the newer way
        System.out.println(client.sql("select * from city where name = :name").param("name", "Bergen").query(City.class).single());
        System.out.println(client.sql("select * from city where name = 'Rome'").query(City.class).optional());

        try {
            jdbc.update("insert into city values ('Oslo', 1)");
        } catch (DuplicateKeyException e) {
            System.out.println("Oslo exists already");
        }
    }
}
```

```output
[City[name=Oslo, people=700]]
City[name=Bergen, people=290]
Optional.empty
Oslo exists already
```

| | JDBC | `JdbcClient` | JPA |
|---|---|---|---|
| You write | Everything | SQL and mapping | Entities |
| Control over the SQL | Full | Full | Less |
| Good for | Understanding the basics | Reports, batches, simple services | Rich models with many relationships |

**The exceptions** belong to the family `DataAccessException`. They're unchecked, and the same for all databases.

**It takes part in transactions** like JPA does. Both can be used in one `@Transactional` method.

</details>

## Likely follow-ups

- **What does `queryForObject` do if there's no row?** It throws an `EmptyResultDataAccessException`. With `JdbcClient`, use `.optional()`.
- **How do you pass a list for `IN`?** With named parameters: `where id in (:ids)`.

## Common trap

Joining user input into the SQL here as well. `JdbcTemplate` protects you only if you use parameters.
