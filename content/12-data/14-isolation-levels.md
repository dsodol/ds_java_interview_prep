---
id: isolation-levels
title: What problems do the transaction isolation levels prevent?
level: hard
java: all versions
---

## Short answer

*Read committed* prevents reading data that isn't committed yet. *Repeatable read* also makes sure that a row you read again hasn't changed. *Serializable* behaves as if the transactions ran one after the other. Higher levels cost more waiting or more retries.

<details>
<summary><strong>Deep dive</strong></summary>

| Level | Dirty read | Non-repeatable read | Phantom read |
|---|---|---|---|
| Read uncommitted | Possible | Possible | Possible |
| Read committed | No | Possible | Possible |
| Repeatable read | No | No | Possible by the standard |
| Serializable | No | No | No |

- **Dirty read:** you see a change that's later rolled back.
- **Non-repeatable read:** you read the same row twice and get different values.
- **Phantom read:** you run the same query twice, and new rows appear.

```java spring
import java.sql.*;

public class IsolationLevels {
    static int stock(Connection c) throws SQLException {
        try (var s = c.createStatement(); var r = s.executeQuery("select stock from item")) { r.next(); return r.getInt(1); }
    }

    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:iso;DB_CLOSE_DELAY=-1";
        try (Connection reader = DriverManager.getConnection(url); Connection writer = DriverManager.getConnection(url);
             var s = writer.createStatement()) {
            s.execute("create table item (stock int)");
            s.execute("insert into item values (5)");

            for (int level : new int[] {Connection.TRANSACTION_READ_COMMITTED, Connection.TRANSACTION_REPEATABLE_READ}) {
                s.execute("update item set stock = 5");
                reader.setTransactionIsolation(level);
                reader.setAutoCommit(false);
                int before = stock(reader);
                s.execute("update item set stock = 4");               // committed by someone else
                System.out.println((level == Connection.TRANSACTION_READ_COMMITTED ? "read committed: " : "repeatable read: ") + before + " then " + stock(reader));
                reader.commit();
                reader.setAutoCommit(true);
            }
        }
    }
}
```

```output
read committed: 5 then 4
repeatable read: 5 then 5
```

**Databases differ.** PostgreSQL, Oracle and SQL Server use read committed by default, MySQL repeatable read. In PostgreSQL, repeatable read also prevents phantoms.

**Two problems that aren't in the table**

- **Lost update:** two transactions read 5, both calculate 4, and both write it. Read committed doesn't prevent this. Use `@Version`, `FOR UPDATE` or `stock = stock - 1`.
- **Write skew:** two doctors are on call. Each checks that there's another one and signs off. Now nobody is on call. Only serializable prevents this, or a lock on something both of them need.

</details>

## Likely follow-ups

- **Why not always serializable?** With many conflicts, transactions are cancelled and have to be repeated. Your code must be ready for that.
- **How do you set it in Spring?** `@Transactional(isolation = Isolation.REPEATABLE_READ)`.

## Common trap

Reciting the table without knowing the default of your own database. Expect the question "and which one do you use?"
