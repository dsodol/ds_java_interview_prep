---
id: database-deadlock
title: What do you do about deadlocks in the database?
level: medium
java: any
---

## Short answer

Two transactions lock the same rows in a different order. The database notices and cancels one of them. Let your code repeat that one. To avoid it, change rows always in the same order, keep transactions short, and have indexes for the conditions of your updates.

<details>
<summary><strong>Deep dive</strong></summary>

```
Transaction A                         Transaction B
update account 1   (locks row 1)
                                      update account 2   (locks row 2)
update account 2   (waits for B)
                                      update account 1   (waits for A)  → deadlock
```

**How to prevent it**

1. **The same order everywhere.** For a transfer, always lock the lower ID first: `select ... where id in (?, ?) order by id for update`.
2. **Short transactions,** without calls to other services.
3. **Good indexes.** Without one, MySQL may lock many more rows than you change.
4. **Less to lock:** one `UPDATE` statement in place of reading, calculating and writing.

**Repeat the canceled transaction,** as a whole and from the beginning:

```
@Retryable(includes = ConcurrencyFailureException.class, maxRetries = 3)
@Transactional
public void transfer(...) { ... }
```

The retry must be *around* the transaction. Inside it, the transaction is already broken.

**How to find the cause:** the database log shows both statements. In MySQL, use `SHOW ENGINE INNODB STATUS`.

**Deadlock or just waiting?** With a *lock wait timeout*, only one is waiting, for someone who holds a lock for a long time. Then look for the long transaction.

</details>

## Likely follow-ups

- **Can a single statement cause one?** Yes. Two large updates can go through the rows in a different order.
- **How do several workers share a list of jobs?** With `FOR UPDATE SKIP LOCKED`. Each takes the next job that isn't locked, and nobody waits.

## Common trap

Seeing a rare deadlock as a disaster. With many transactions, it's normal. What counts is that the retry works.
