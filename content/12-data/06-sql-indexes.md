---
id: sql-indexes
title: How does a database index work, and when is it not used?
level: medium
java: all versions
---

## Short answer

An index is a sorted copy of one or more columns, usually a B-tree, with pointers to the rows. The database finds a value in a few steps instead of reading the whole table. It isn't used if you change the column in the condition, search with a leading `%`, or need a large part of the table.

<details>
<summary><strong>Deep dive</strong></summary>

**An index on several columns works from left to right,** like a phone book sorted by last name, then first name. An index on `(customer_id, created_at)` helps with

| Condition | Helps? |
|---|---|
| `customer_id = 5` | Yes |
| `customer_id = 5 and created_at > ...` | Yes, very well |
| `customer_id = 5 order by created_at` | Yes, it's already sorted |
| `created_at > ...` alone | Hardly |

So put columns compared with `=` first, then the one for a range or for sorting.

**Why an index isn't used**

| Query | Better |
|---|---|
| `where year(created) = 2026` | `where created >= '2026-01-01' and created < '2027-01-01'` |
| `where lower(email) = ?` | An index on `lower(email)` |
| `where name like '%son'` | A full-text or trigram index |
| `where phone = 12345`, with `phone` as text | Compare with text: `'12345'` |

**What it costs:** each `INSERT`, `UPDATE` and `DELETE` must also change all the affected indexes, and they need space. Don't add one for every column.

**Always look at the plan:** `EXPLAIN ANALYZE` shows what the database really does. Watch for a full scan of a large table, and for a big difference between the estimated and the real number of rows.

</details>

## Likely follow-ups

- **What is a covering index?** One that contains all the columns a query needs. The database doesn't have to look at the table at all.
- **Are foreign keys indexed automatically?** In MySQL yes, in PostgreSQL and Oracle no. A missing one makes joins and deletes slow.
- **Why does an index on `gender` help little?** Each value matches a large part of the table. Reading the table directly is then cheaper.
- **What is the difference between a clustered and a non-clustered index?** In a clustered one, the rows themselves are stored in the order of the index. In MySQL (InnoDB), that's the primary key. PostgreSQL stores rows separately, and all its indexes point to them.

## Common trap

"The query is slow, so add an index." Look at the plan first. Maybe there is one, and it's just not used.
