---
id: sql-nosql
title: When do you choose a NoSQL database over SQL?
level: medium
java: any
---

## Short answer

A relational database such as PostgreSQL is the right start for most applications: transactions, flexible queries, clear structure. NoSQL fits special needs: documents without a fixed structure, very high write load, simple access by key, or data that's a network.

<details>
<summary><strong>Deep dive</strong></summary>

| Type | Example | Good for |
|---|---|---|
| Relational | PostgreSQL, MySQL | Nearly all business data |
| Document | MongoDB | Objects with changing structure, such as product catalogs |
| Key-value | Redis, DynamoDB | Sessions, caches, shopping carts |
| Wide column | Cassandra | Huge amounts of data written all the time, such as sensor values |
| Graph | Neo4j | Relationships over many steps, such as fraud detection |
| Search | Elasticsearch, OpenSearch | Full-text search, logs |

| | SQL | NoSQL (typically) |
|---|---|---|
| Structure | Fixed, checked by the database | Flexible, the application must check |
| Relationships | Joins | Stored together, or several queries |
| Transactions | Across all tables | Often only within one document |
| Growing | A larger server, read copies | More servers |
| Design starts from | The data | The queries |

**"NoSQL scales better" is only half the truth.** A single PostgreSQL server handles more than most applications will ever need. What you give up, joins and constraints, you notice every day.

**PostgreSQL can do both:** `jsonb` columns store documents, with an index. This is often enough.

</details>

## Likely follow-ups

- **Which MongoDB basics should you know?** Documents in collections, IDs of type `ObjectId`, embedding or referencing, indexes as in SQL, and transactions across documents since version 4.0.
- **How do you decide whether to embed or reference?** Embed what's read together and belongs to one thing. Reference what's shared or grows without limit.

## Common trap

Choosing MongoDB because the structure "isn't clear yet". It's then spread over the code of all the applications that read the data.
