---
id: database-per-service
title: Why should each microservice have its own database?
level: medium
java: any
---

## Short answer

So it can change its structure without asking others, and nobody goes around its rules. With a shared database, the services are tied together through the tables. The price: no joins across services, and data that's consistent only after a moment.

<details>
<summary><strong>Deep dive</strong></summary>

**What goes wrong with a shared database**

- Renaming a column breaks services you don't even know.
- One service with heavy queries slows down all the others.
- Nobody knows who's responsible for a table.
- Rules in the code are skipped when another service writes directly.

**"Own database" doesn't have to mean own server.** A schema of its own with its own user is often enough. What matters is that nobody else has access.

**How do you get data from several services?**

| Way | Good for |
|---|---|
| Ask each service and combine | A few objects |
| Keep a copy, updated by events | Data you need all the time |
| A read model for a certain page (CQRS) | Searching and listing over several services |
| A data warehouse | Reports |

**Why copies are all right:** the customer service owns the address. Shipping has a copy for its own work. There's still only one place where it's *changed*.

**How do you split an existing database?** In small steps: first separate the code, then stop joins across the boundary, then move the tables. During the change, keep both in step with events.

</details>

## Likely follow-ups

- **What is *polyglot persistence*?** Each service uses the kind of database that suits it. Good in moderation, because someone has to run them all.
- **What about reference data such as countries?** A copy in each service, or a small library. It hardly ever changes.

## Common trap

Demanding a report "with one SQL query over everything". That isn't possible any more. Plan the reporting from the beginning.
