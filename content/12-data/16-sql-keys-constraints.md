---
id: sql-keys-constraints
title: What are keys, constraints and normal forms?
level: easy
java: all versions
---

## Short answer

A primary key identifies a row. A foreign key points to a row in another table, and the database makes sure it exists. Further constraints are `UNIQUE`, `NOT NULL` and `CHECK`. Normalization avoids storing the same fact twice.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class SqlKeysConstraints {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
            s.execute("create table customer (id int primary key, email varchar(50) not null unique)");
            s.execute("create table orders (id int primary key, customer_id int not null references customer(id), total int check (total > 0))");
            s.execute("insert into customer values (1, 'ada@x.com')");
            s.execute("insert into orders values (1, 1, 50)");

            for (String sql : new String[] {
                    "insert into customer values (2, 'ada@x.com')",      // email isn't unique
                    "insert into orders values (2, 99, 10)",             // customer doesn't exist
                    "insert into orders values (3, 1, -5)",              // total isn't positive
                    "delete from customer where id = 1"}) {              // still has an order
                try { s.execute(sql); System.out.println("ok"); }
                catch (SQLIntegrityConstraintViolationException e) { System.out.println("refused"); }
            }
        }
    }
}
```

```output
refused
refused
refused
refused
```

**The normal forms, simply put**

1. **First:** one value per cell. No list such as `"tea,milk"`.
2. **Second:** every column depends on the *whole* key, not on a part of it.
3. **Third:** no column depends on another one that isn't the key. A city belongs to the postal code, not to the customer.

**Denormalizing** means storing things twice on purpose, to read faster. An order should store the price at the time of the order anyway. That isn't duplicate data, it's a fact of its own.

| | Number as a key | UUID as a key |
|---|---|---|
| Size | 8 bytes | 16 bytes |
| Can be created | By the database | Anywhere |
| Guessable | Yes | No |
| Index | Grows at the end | Random ones spread out. UUID version 7 is sorted by time |

**`DELETE`, `TRUNCATE`, `DROP`:** delete chosen rows, empty the table quickly, remove the table itself.

</details>

## Likely follow-ups

- **What's the difference between `UNION` and `UNION ALL`?** `UNION` removes duplicates, which takes time. `UNION ALL` keeps everything.
- **Why constraints, if the application checks as well?** Because two requests can arrive at the same time, and because other programs may write to the same database.

## Common trap

Using the email address as the primary key. It can change.
