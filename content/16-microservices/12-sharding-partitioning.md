---
id: sharding-partitioning
title: What is the difference between partitioning, sharding and replication?
level: hard
java: any
---

## Short answer

Partitioning splits a large table into parts inside one database. Sharding spreads the parts over several servers. Replication keeps copies of the same data, for safety and for more reads. Sharding is the last resort, because it makes everything harder.

<details>
<summary><strong>Deep dive</strong></summary>

| | Splits or copies | Helps with | Doesn't help with |
|---|---|---|---|
| Partitioning | Splits, same server | Large tables, deleting old data quickly | CPU and memory of the server |
| Replication | Copies | Many reads, failure of a server | Many writes |
| Sharding | Splits, several servers | Many writes, very much data | Queries across all the parts |

**How do you choose the part?**

| By | Advantage | Disadvantage |
|---|---|---|
| Range, such as month | Good for time ranges | The newest part gets all the load |
| Hash of the key | Even distribution | Ranges are spread over all the parts |
| Tenant or country | All the data of a customer together | Large customers make uneven parts |

**The key decides everything.** With `customer_id`, the orders of one customer are on one server, and their queries stay fast. A question over all customers has to ask every server.

**Adding a server:** with `hash % number`, nearly everything moves to a new place. *Consistent hashing*, or a fixed large number of slots as in Redis, moves only a small part.

**Try these first:** better indexes, a cache, a larger server, copies for reading, archiving old data. One good PostgreSQL server goes a long way.

**Copies lag behind.** Someone who saves and reads from a copy right away may not see their change. Read from the main server for a short while after a write.

</details>

## Likely follow-ups

- **How do you create unique IDs across servers?** With a UUID version 7 or Snowflake IDs, which contain the time, the server and a counter.
- **How do you change the number of shards?** With a tool, in several steps, with a lot of care. That's the reason to wait as long as possible.

## Common trap

Suggesting sharding for a table with ten million rows. That's small for a database today.
