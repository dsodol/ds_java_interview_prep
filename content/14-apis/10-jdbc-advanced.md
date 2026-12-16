---
id: jdbc-advanced
title: How do batches, savepoints and transactions work in JDBC?
level: medium
java: all versions
---

## Short answer

Turn off auto-commit with `setAutoCommit(false)`, then end with `commit()` or `rollback()`. `addBatch` and `executeBatch` send many rows together. A `Savepoint` lets you undo only the last part of a transaction.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import java.sql.*;

public class JdbcAdvanced {
    static int count(Connection c) throws SQLException {
        try (var s = c.createStatement(); var r = s.executeQuery("select count(*) from item")) { r.next(); return r.getInt(1); }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
            s.execute("create table item (id int primary key, name varchar(20), photo blob)");
            c.setAutoCommit(false);

            try (PreparedStatement p = c.prepareStatement("insert into item (id, name) values (?, ?)")) {
                for (int i = 1; i <= 100; i++) { p.setInt(1, i); p.setString(2, "item " + i); p.addBatch(); }
                System.out.println(p.executeBatch().length + " in one batch");
            }

            Savepoint before = c.setSavepoint();
            s.execute("delete from item where id > 10");
            System.out.println(count(c));
            c.rollback(before);
            System.out.println(count(c));
            c.commit();

            DatabaseMetaData db = c.getMetaData();
            System.out.println(db.getDatabaseProductName() + " " + db.supportsSavepoints());
            try (ResultSet r = s.executeQuery("select id, name from item limit 1")) {
                ResultSetMetaData columns = r.getMetaData();
                System.out.println(columns.getColumnCount() + " " + columns.getColumnTypeName(2));
            }
        }
    }
}
```

```output
100 in one batch
10
100
H2 true
2 CHARACTER VARYING
```

**The `Connection` controls the transaction.** With auto-commit, the default, each statement is a transaction of its own.

**Large values:** a `BLOB` holds bytes, a `CLOB` text. Read them as a stream (`getBinaryStream`), not as an array. Large files are usually better off in a file store, with only the address in the database.

**Reading many rows:** some drivers load the complete result into memory. `setFetchSize(500)` reads in portions. With PostgreSQL, this only works if auto-commit is off.

**Locking:** `SELECT ... FOR UPDATE` is pessimistic. A version column in the `WHERE` clause is optimistic. JDBC itself has nothing for this, it's all in the SQL.

</details>

## Likely follow-ups

- **What is a `RowSet`?** A `ResultSet` that can also be used without an open connection. It's rarely used today.
- **Why must you set auto-commit back?** The connection goes back to the pool, and the next user expects the default. Good pools reset it.

## Common trap

Catching the `SQLException` and not rolling back. The connection returns to the pool with an open transaction.
