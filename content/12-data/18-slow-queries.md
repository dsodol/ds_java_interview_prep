---
id: slow-queries
title: How do you optimize a slow SQL query?
level: medium
java: any
---

## Short answer

Look at the plan with `EXPLAIN ANALYZE` and find the step that takes the time. Check whether an index is missing or not used, whether the estimates are far off, and whether you're reading more than you need. Change one thing and measure again.

<details>
<summary><strong>Deep dive</strong></summary>

**An example plan from PostgreSQL**

```
Sort  (actual time=812.4..812.9 rows=1000)
  ->  Seq Scan on orders  (cost=... rows=50) (actual time=0.1..790.2 rows=1000 loops=1)
        Filter: (status = 'OPEN' AND customer_id = 42)
        Rows Removed by Filter: 4999000
```

Read it from the inside out. Here, five million rows were read to find 1,000. An index on `(customer_id, status)` would help.

| In the plan | Means |
|---|---|
| `Seq Scan` on a large table | Reads everything. Fine for small tables |
| `Index Scan` | Uses an index, then reads the rows |
| `Index Only Scan` | Everything needed is in the index |
| `Nested Loop` with many `loops` | Good for a few rows, terrible for many |
| `Hash Join` | Good for many rows |
| Estimated 50 rows, really 1,000,000 | The statistics are out of date |

**What to check, in order**

1. Do you need all the columns and rows? Is there a `LIMIT`?
2. Does a fitting index exist? Is the column used without a function around it?
3. Are the statistics current? `ANALYZE` refreshes them.
4. Is the query waiting for a lock, and not slow at all?
5. Does it run once, or a thousand times in a loop?

**Cardinality** is the number of different values in a column. An index on `email` (many) is very selective, one on `status` (few) hardly is. If you always look for the rare value, a *partial index* is ideal: `create index on orders (created) where status = 'OPEN'`.

</details>

## Likely follow-ups

- **Which queries do you start with?** The ones that cost the most in total, time × number of calls. PostgreSQL shows them in `pg_stat_statements`.
- **What if it can't get any faster?** Calculate the result beforehand, in a summary table or materialized view.

## Common trap

Testing with ten rows on your own computer. The plan is completely different with ten million.
