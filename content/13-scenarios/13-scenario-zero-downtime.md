---
id: scenario-zero-downtime
title: How do you rename a database column without downtime?
level: hard
java: any
---

## Short answer

In several steps that each work with the old *and* the new version of the code: add the new column, write to both, copy the old data, switch reading to the new one, and only then remove the old column. This is called *expand and contract*.

<details>
<summary><strong>Deep dive</strong></summary>

**Why not in one step?** During a rolling deployment, old and new instances run side by side for some minutes. If you rename the column, the old ones fail at once. And if you have to roll back the code, the old version needs the old column.

| Release | Database | Code |
|---|---|---|
| 1 | Add `full_name`, allow `NULL` | Writes to `name` and `full_name`, reads `name` |
| – | Copy old rows in small portions | – |
| 2 | – | Reads `full_name`, still writes both |
| 3 | – | Uses only `full_name` |
| 4 | Remove `name` | – |

After each step, you can go back by one.

**Changes that are dangerous on large tables**

| Change | Risk | Better |
|---|---|---|
| Creating an index | Blocks writing | `CREATE INDEX CONCURRENTLY` in PostgreSQL |
| `SET NOT NULL` | Checks every row while holding a lock | Add a constraint as `NOT VALID`, then validate it |
| Changing a column type | May rewrite the whole table | A new column, as above |
| `UPDATE` of all rows | Long locks, a lot of log data | Portions of a few thousand rows |

**Set a limit for waiting for locks,** such as `SET lock_timeout = '5s'`. Otherwise a small `ALTER TABLE` waits behind a long query, and everything that comes later waits behind the `ALTER`.

**The same idea works for APIs and messages:** first add, then switch, then remove. Adding an optional field is safe. Removing or renaming one isn't.

</details>

## Likely follow-ups

- **Who runs the changes?** A tool such as Flyway or Liquibase, as versioned scripts in the repository. Never change a script that has already run.
- **How do you turn a new feature on only for some users?** With a feature flag. That keeps deploying the code apart from releasing the feature.

## Common trap

Suggesting a maintenance window right away. It may be fine, but the question is whether you know the other way.
