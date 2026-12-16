---
id: jdbc-basics
title: How do you access a database with plain JDBC?
level: easy
java: all versions
---

## Short answer

Get a `Connection` from a `DataSource`, create a `PreparedStatement`, set the parameters, run it, and go through the `ResultSet`. Close all three with `try`-with-resources. `executeQuery` is for `SELECT`, `executeUpdate` for changes.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;
import java.time.LocalDate;

public class JdbcBasics {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:")) {
            try (Statement s = c.createStatement()) {
                s.execute("create table task (id int auto_increment primary key, name varchar(50), due date)");
            }
            try (PreparedStatement p = c.prepareStatement("insert into task (name, due) values (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
                p.setString(1, "write tests");
                p.setObject(2, LocalDate.of(2026, 12, 24));
                System.out.println(p.executeUpdate() + " row");
                try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); System.out.println("id " + keys.getInt(1)); }

                p.setString(1, "someday");
                p.setNull(2, Types.DATE);
                p.executeUpdate();
            }
            try (PreparedStatement p = c.prepareStatement("select name, due from task order by id");
                 ResultSet r = p.executeQuery()) {
                while (r.next()) System.out.println(r.getString("name") + " " + r.getObject("due", LocalDate.class));
            }
        }
    }
}
```

```output
1 row
id 1
write tests 2026-12-24
someday null
```

| Part | Job |
|---|---|
| Driver | Translates JDBC into the language of one database |
| `DriverManager` | Opens a new connection each time. For small programs |
| `DataSource` | Usually a pool, such as HikariCP. For applications |
| `Statement` | Fixed SQL without parameters |
| `PreparedStatement` | SQL with parameters. Nearly always the right choice |
| `CallableStatement` | Stored procedures |

**Driver types:** there were four. Today, practically all are type 4: written in pure Java and talking directly to the database. `Class.forName("...Driver")` hasn't been needed since JDBC 4.

**`execute`, `executeQuery`, `executeUpdate`:** the first is for any SQL and says whether there's a result. The others return a `ResultSet` and the number of changed rows.

</details>

## Likely follow-ups

- **Why is opening a connection slow?** Network, encryption, login and a process or thread in the database. That's why there are pools.
- **What's the difference from `JdbcTemplate`?** It does the opening, closing, looping and translating of errors for you.

## Common trap

`rs.getInt("age")` returns 0 for `NULL`. Check `rs.wasNull()`, or use `getObject("age", Integer.class)`.
