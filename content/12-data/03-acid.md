---
id: acid
title: What does ACID mean?
level: easy
java: all versions
---

## Short answer

Four guarantees of a database transaction. Atomicity: all or nothing. Consistency: the rules of the database hold before and after. Isolation: transactions that run at the same time don't disturb each other. Durability: what's committed survives a crash.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class Acid {
    static int balance(Connection c, String name) throws SQLException {
        try (var p = c.prepareStatement("select balance from account where name = ?")) {
            p.setString(1, name);
            try (var r = p.executeQuery()) { r.next(); return r.getInt(1); }
        }
    }

    static void transfer(Connection c, String from, String to, int amount) throws SQLException {
        c.setAutoCommit(false);
        try (var p = c.prepareStatement("update account set balance = balance + ? where name = ?")) {
            p.setInt(1, amount);  p.setString(2, to);   p.executeUpdate();
            p.setInt(1, -amount); p.setString(2, from); p.executeUpdate();
            c.commit();
            System.out.println("transferred " + amount);
        } catch (SQLException e) {
            c.rollback();
            System.out.println("rolled back " + amount);
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
            s.execute("create table account (name varchar(20), balance int check (balance >= 0))");
            s.execute("insert into account values ('ada', 100), ('bob', 0)");
            transfer(c, "ada", "bob", 60);
            transfer(c, "ada", "bob", 60);
            System.out.println(balance(c, "ada") + " " + balance(c, "bob"));
        }
    }
}
```

```output
transferred 60
rolled back 60
40 60
```

In the second transfer, Bob's balance had already been increased. The rule `balance >= 0` then stopped the second step, and the rollback undid the first one as well.

**How databases do it**

- *Atomicity and durability:* changes are first written to a log on disk. After a crash, the database uses it to finish or undo them.
- *Isolation:* with locks, or by keeping several versions of a row (MVCC), so readers don't have to wait for writers.

</details>

## Likely follow-ups

- **What's the C in the CAP theorem?** Something else: that all nodes of a distributed system show the same data.
- **How do you handle a change across two services?** One database transaction isn't possible. Use a *saga*: a series of local transactions, each with a step that can undo it.

## Common trap

Saying that isolation is always complete. By default, most databases use a weaker level for speed.
