---
id: sql-group-by
title: What is the difference between WHERE and HAVING?
level: easy
java: all versions
---

## Short answer

`WHERE` filters rows before they're grouped. `HAVING` filters the groups afterwards, so it can use sums and counts. If you want a summary next to each single row, use a window function.

<details>
<summary><strong>Deep dive</strong></summary>

**The order in which a query is worked out:** `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`. This is why you can't use an alias from `SELECT` in `WHERE`.

```java spring
import java.sql.*;

public class SqlGroupBy {
    static void query(Connection c, String sql) throws SQLException {
        try (var s = c.createStatement(); var r = s.executeQuery(sql)) {
            int columns = r.getMetaData().getColumnCount();
            while (r.next()) {
                StringBuilder row = new StringBuilder();
                for (int i = 1; i <= columns; i++) row.append(r.getString(i)).append(' ');
                System.out.println(row.toString().trim());
            }
            System.out.println("--");
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
            s.execute("create table employee (name varchar(20), team varchar(20), salary int)");
            s.execute("insert into employee values ('Ada','dev',90), ('Bob','dev',70), ('Cy','ops',60), ('Di','ops',80), ('Ed','hr',50)");

            query(c, "select team, count(*), avg(salary) from employee where salary >= 60 group by team having count(*) > 1 order by team");

            query(c, """
                select name, team, salary from (
                    select name, team, salary, rank() over (partition by team order by salary desc) as place
                    from employee) ranked
                where place = 1 order by team""");
        }
    }
}
```

```output
dev 2 80.0
ops 2 70.0
--
Ada dev 90
Ed hr 50
Di ops 80
--
```

The second query finds the best-paid person in each team. With `GROUP BY` alone, you'd get the highest salary but not the name.

**Window functions worth knowing:** `row_number()`, `rank()`, `dense_rank()`, `lag()` for the previous row, and `sum(x) over (order by date)` for a running total.

</details>

## Likely follow-ups

- **What's the difference between `rank` and `dense_rank`?** After two in first place, `rank` continues with 3 and `dense_rank` with 2. `row_number` gives each row its own number.
- **How do you find the second highest salary?** `dense_rank()` equal to 2. This handles duplicates, unlike `LIMIT 1 OFFSET 1`.
- **What's the difference between `count(*)` and `count(column)`?** The second leaves out `NULL` values.

## Common trap

Filtering rows in `HAVING`. It gives the right result, but the database first groups rows that you then throw away.
