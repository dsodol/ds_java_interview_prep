---
id: sql-subqueries
title: When do you use a subquery, a join or a CTE?
level: medium
java: all versions
---

## Short answer

A join is the usual choice when you need columns from both tables. `EXISTS` fits the question "is there one?". A CTE, `WITH name AS (...)`, splits a long query into readable steps. A correlated subquery refers to the outer row and may run once for each of them.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class SqlSubqueries {
    static void show(Statement s, String sql) throws SQLException {
        try (ResultSet r = s.executeQuery(sql)) {
            StringBuilder out = new StringBuilder();
            while (r.next()) out.append(r.getString(1)).append(' ');
            System.out.println(out.toString().trim());
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
            s.execute("create table employee (id int, name varchar(20), boss int, team varchar(10), salary int)");
            s.execute("insert into employee values (1,'Ada',null,'dev',90), (2,'Bob',1,'dev',60), (3,'Cy',1,'ops',70), (4,'Di',3,'ops',40)");

            // Correlated: who earns more than the average of their own team?
            show(s, "select name from employee e where salary > (select avg(salary) from employee where team = e.team) order by name");
            // The same with a CTE and a join:
            show(s, """
                with average as (select team, avg(salary) as a from employee group by team)
                select name from employee e join average on average.team = e.team where salary > a order by name""");
            // Who has nobody reporting to them?
            show(s, "select name from employee e where not exists (select 1 from employee x where x.boss = e.id) order by name");
            // Recursive: everyone below Ada
            show(s, """
                with recursive below(id, name) as (
                    select id, name from employee where boss = 1
                    union all
                    select e.id, e.name from employee e join below on e.boss = below.id)
                select name from below order by name""");
        }
    }
}
```

```output
Ada Cy
Ada Cy
Bob Di
Bob Cy Di
```

**Join or subquery: which is faster?** Modern databases often turn both into the same plan. So write the clearer one, and look at the plan if it's slow.

**`IN` or `EXISTS`?** Mostly the same. The negative forms differ: `NOT IN` returns nothing if the list contains a `NULL`. `NOT EXISTS` is safe.

**A self join** connects a table with itself, for example employees with their bosses.

</details>

## Likely follow-ups

- **What is a view?** A stored query with a name. A *materialized* view also stores the result, and has to be refreshed.
- **How do you delete duplicates?** Number them with `row_number() over (partition by email order by id)`, and delete those with a number above 1.

## Common trap

Putting a subquery into the `SELECT` list of a large result. It runs for every row, like an N+1 problem inside the database.
