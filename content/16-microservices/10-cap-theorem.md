---
id: cap-theorem
title: What does the CAP theorem say?
level: hard
java: any
---

## Short answer

If the network between the parts of a distributed system fails, you must choose: either stay consistent and refuse some requests, or stay available and risk old data. Without a failure, you can have both. Many systems let you choose for each operation.

<details>
<summary><strong>Deep dive</strong></summary>

| Letter | Meaning |
|---|---|
| C, consistency | Every read sees the latest write |
| A, availability | Every request to a working node gets an answer |
| P, partition tolerance | The system goes on although messages between nodes are lost |

**"Pick two of three" is misleading.** Networks do fail, so you can't give up P. The real question is: *during a failure, C or A?*

| | During a failure | Examples |
|---|---|---|
| CP | Refuses requests it can't answer safely | ZooKeeper, etcd, a bank account |
| AP | Answers, perhaps with old data | Cassandra, DNS, a shopping cart |

**PACELC** adds what matters every day: *else*, so without a failure, you choose between *latency* and *consistency*. Waiting for all copies takes time.

**Eventual consistency** means: if nobody writes any more, all copies will be the same after a while. Usually it's milliseconds. Your application must handle it, for example by showing users their own change right away (*read your own writes*).

**Quorum:** with 3 copies, write to 2 and read from 2. Then at least one of those you read has the latest value: W + R > N.

</details>

## Likely follow-ups

- **What is split brain?** After a network failure, both halves think they're the leader and accept writes. A majority prevents that, which is why clusters have an odd number of nodes.
- **Where does a single PostgreSQL server fit?** Nowhere. The theorem is about several nodes.

## Common trap

Confusing the C in CAP with the C in ACID. One is about identical copies, the other about the rules of the database.
