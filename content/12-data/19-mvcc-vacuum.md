---
id: mvcc-vacuum
title: How do PostgreSQL's MVCC and VACUUM work?
level: hard
java: any
---

## Short answer

An update doesn't overwrite a row. It writes a new version and marks the old one as ended. Each transaction sees the versions that were valid when it started, so readers and writers don't block each other. `VACUUM` later removes versions nobody needs any more.

<details>
<summary><strong>Deep dive</strong></summary>

```
id | balance | valid from | valid until
 1 |     100 | tx 10      | tx 25        ← older transactions still see this one
 1 |      80 | tx 25      |              ← new ones see this
```

**What follows from that**

- **Readers don't block writers,** and writers don't block readers. Only two writers on the same row have to wait for each other.
- **Dead rows need space.** A table with many updates grows, although the number of rows stays the same. That's called *bloat*.
- **Autovacuum** cleans up in the background. Leave it on. For tables with many changes, let it run more often.
- **A long transaction stops the cleaning.** As long as it's open, all the versions it might still see must be kept. A forgotten session "idle in transaction" can bloat the whole database.

| Command | What it does |
|---|---|
| `VACUUM` | Makes the space of dead rows reusable. Doesn't block |
| `VACUUM FULL` | Rewrites the table and returns space. Locks it completely |
| `ANALYZE` | Refreshes the statistics for the planner |

**In other databases:** MySQL (InnoDB) and Oracle also have MVCC, but keep old versions in a separate area, the *undo log*.

**What it means for isolation:** with *read committed*, each statement gets a new snapshot. With *repeatable read*, the whole transaction has one. If someone else changed a row in the meantime, PostgreSQL reports `could not serialize access`, and you repeat the transaction.

</details>

## Likely follow-ups

- **Why is `SELECT count(*)` slow in PostgreSQL?** It has to check for each row whether your transaction may see it.
- **How do you find long transactions?** In the view `pg_stat_activity`, sorted by `xact_start`.

## Common trap

Running `VACUUM FULL` during the day. It blocks every access to the table.
