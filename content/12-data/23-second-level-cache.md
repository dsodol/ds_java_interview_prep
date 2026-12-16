---
id: second-level-cache
title: What is Hibernate's second-level cache?
level: medium
java: all versions
---

## Short answer

An optional cache shared by all transactions, unlike the first-level cache, which lives only in one. It helps with data that's read often and rarely changed, looked up by ID. You turn it on for each entity and need a provider such as Caffeine or Redis.

<details>
<summary><strong>Deep dive</strong></summary>

| | First level | Second level | Query cache |
|---|---|---|---|
| Lives in | One persistence context | The whole application | The whole application |
| Turned on | Always | On demand | On demand |
| Finds by | ID | ID | The query and its parameters |
| Stores | Objects | Values of the columns | IDs of the results |

**Setting it up**

```
hibernate.cache.use_second_level_cache=true
hibernate.cache.region.factory_class=jcache
jakarta.persistence.sharedCache.mode=ENABLE_SELECTIVE

@Entity @Cacheable
@org.hibernate.annotations.Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Country { ... }
```

| Strategy | For |
|---|---|
| `READ_ONLY` | Data that never changes |
| `NONSTRICT_READ_WRITE` | Rare changes, old values are acceptable for a moment |
| `READ_WRITE` | Changes, with correct values |

**It only helps when you look up by ID,** as `find` and lazy loading of a `@ManyToOne` do. Queries go to the database, unless you use the query cache. That one is emptied with *every* change to one of its tables, so it's rarely worth it.

**The risks**

- Changes made directly in the database, or by another program, aren't noticed.
- With several servers, each has its own cache, unless you use a shared one.

**The alternative:** `@Cacheable` from Spring on a service method. It's easier to understand, and you store finished DTOs.

</details>

## Likely follow-ups

- **How do you check that it works?** With Hibernate's statistics: hits, misses and entries for each region.
- **What's good to cache?** Countries, currencies, categories, settings. Not orders or stock.

## Common trap

Turning it on for all entities to "make JPA fast". First fix the N+1 queries.
