---
id: sql-joins
title: What is the difference between INNER JOIN and LEFT JOIN?
level: easy
java: all versions
---

## Short answer

An `INNER JOIN` returns only rows that match in both tables. A `LEFT JOIN` returns all rows of the left table, with `NULL` where there's no match on the right. A condition on the right table in the `WHERE` clause turns a left join back into an inner join.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class SqlJoins {
    static void query(Connection c, String sql) throws SQLException {
        try (var s = c.createStatement(); var r = s.executeQuery(sql)) {
            StringBuilder out = new StringBuilder();
            while (r.next()) out.append(r.getString(1)).append(':').append(r.getString(2)).append("  ");
            System.out.println(out.toString().trim());
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
            s.execute("create table customer (id int, name varchar(20))");
            s.execute("create table orders (customer_id int, total int)");
            s.execute("insert into customer values (1,'Ada'), (2,'Bob'), (3,'Cy')");
            s.execute("insert into orders values (1,50), (1,70), (2,20)");

            query(c, "select name, total from customer join orders on id = customer_id order by name, total");
            query(c, "select name, total from customer left join orders on id = customer_id order by name, total");
            query(c, "select name, total from customer left join orders on id = customer_id where total > 30 order by name, total");
            query(c, "select name, total from customer left join orders on id = customer_id and total > 30 order by name, total");
            query(c, "select name, total from customer left join orders on id = customer_id where total is null order by name");
        }
    }
}
```

```output
Ada:50  Ada:70  Bob:20
Ada:50  Ada:70  Bob:20  Cy:null
Ada:50  Ada:70
Ada:50  Ada:70  Bob:null  Cy:null
Cy:null
```

**Compare lines 3 and 4.** With the condition in `WHERE`, customers without a large order disappear. In the `ON` clause, they stay.

**The last line** answers "which customers have no orders?", a favorite exercise. `NOT EXISTS` works as well.

Ada appears twice, because she has two orders. If you add up something from the *customer* table after such a join, you count it twice.

</details>

## Likely follow-ups

- **What other joins are there?** `RIGHT JOIN` is the mirror image, `FULL JOIN` keeps rows from both sides, and `CROSS JOIN` combines each with each.
- **Why is `NOT IN` risky?** If the subquery returns a `NULL`, the result is always empty. Use `NOT EXISTS`.

## Common trap

Forgetting that `NULL = NULL` isn't true in SQL. Use `IS NULL`.
