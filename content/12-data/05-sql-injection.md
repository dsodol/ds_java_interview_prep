---
id: sql-injection
title: What is SQL injection, and how do you prevent it?
level: easy
java: all versions
---

## Short answer

An attacker sends text that becomes part of your SQL and changes what it does. Never build SQL by joining strings with user input. Use parameters: the database then treats the input only as a value.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class SqlInjection {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
            s.execute("create table users (name varchar(50), password varchar(50))");
            s.execute("insert into users values ('admin', 'x7Kq!')");

            String name = "admin' --";
            String password = "wrong";

            String sql = "select count(*) from users where name = '" + name + "' and password = '" + password + "'";
            System.out.println(sql);
            try (var r = s.executeQuery(sql)) { r.next(); System.out.println("unsafe: logged in = " + (r.getInt(1) == 1)); }

            try (var p = c.prepareStatement("select count(*) from users where name = ? and password = ?")) {
                p.setString(1, name);
                p.setString(2, password);
                try (var r = p.executeQuery()) { r.next(); System.out.println("safe: logged in = " + (r.getInt(1) == 1)); }
            }
        }
    }
}
```

```output
select count(*) from users where name = 'admin' --' and password = 'wrong'
unsafe: logged in = true
safe: logged in = false
```

The quote ends the text, and `--` turns the password check into a comment.

**JPA doesn't protect you automatically.** `createQuery("... where name = '" + name + "'")` has the same hole. Use `:name` and `setParameter`.

**Parameters only work for values,** not for column names or `ASC` and `DESC`. If users can choose how to sort, compare their choice with a fixed list of allowed names.

**As a second line of defense,** the database user of your application should have only the rights it needs.

</details>

## Likely follow-ups

- **Are prepared statements also faster?** They can be, because the database may reuse the plan for the query.
- **What other injections are there?** The same idea works with shell commands, LDAP and HTML. In HTML it's called cross-site scripting, XSS.

## Common trap

"We filter out quotes." There are always ways around that. Keep the code and the data apart.
